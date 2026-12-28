#!/usr/bin/env bash
set -Eeuo pipefail

source "$(dirname "$(realpath "${BASH_SOURCE[0]}")")/common.sh"

# git-am is used for Chromium and V8 patch stacks. Supply a CI-only
# committer identity without changing the runner's global git configuration.
export GIT_COMMITTER_NAME="${GIT_COMMITTER_NAME:-Cirpher CI}"
export GIT_COMMITTER_EMAIL="${GIT_COMMITTER_EMAIL:-cirpher-ci@users.noreply.github.com}"

# Signing material must be removed even when dependency setup or compilation fails.
trap 'rm -rf -- "$SCRIPT_DIR/keys"' EXIT

set_keys
install_deps
sudo dpkg --add-architecture i386
sudo apt-get update
sudo apt-get install -y libgcc-s1:i386

fetch_chromium
sync_chromium
./build/install-build-deps.sh --no-prompt

source "$SCRIPT_DIR/patch.sh"
cp "$SCRIPT_DIR/args.gn" out/Default/args.gn
gn gen out/Default
mkdir -p out/tmp out/release

move_single_artifact() {
    local pattern="$1"
    local destination="$2"
    local -a matches=()

    mapfile -t matches < <(find out/Default/apks -type f -name "$pattern" -print)
    if [[ ${#matches[@]} -ne 1 ]]; then
        printf 'ERROR: expected exactly one %s under out/Default/apks; found %s\n' "$pattern" "${#matches[@]}" >&2
        printf '%s\n' "${matches[@]}" >&2
        return 1
    fi
    mv -- "${matches[0]}" "$destination"
}

autoninja -C out/Default chrome_public_apk
move_single_artifact 'Chrome*.apk' "out/tmp/$VERSION-armeabi-v7a.apk"

sed -i 's/target_cpu = "arm"/target_cpu = "arm64"/' out/Default/args.gn
autoninja -C out/Default chrome_public_apk chrome_public_bundle
move_single_artifact 'Chrome*.apk' "out/tmp/$VERSION-arm64-v8a.apk"
move_single_artifact 'Chrome*.aab' "out/tmp/$VERSION-arm64-v8a.aab"

export PATH="$PWD/third_party/jdk/current/bin/:$PATH"
export ANDROID_HOME="$PWD/third_party/android_sdk/public"
sign_apk "out/tmp/$VERSION-armeabi-v7a.apk" "out/release/$VERSION-armeabi-v7a.apk"
sign_apk "out/tmp/$VERSION-arm64-v8a.apk" "out/release/$VERSION-arm64-v8a.apk"
sign_aab "out/tmp/$VERSION-arm64-v8a.aab" "out/release/$VERSION-arm64-v8a.aab"

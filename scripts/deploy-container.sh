#!/bin/sh
set -eu

case "$GOOSE_DEPLOY_ENV:$TAG" in
  preview:preview-*) name=gooseui-preview; port=3016; tags='^preview-' ;;
  production:[0-9a-f]*) name=gooseui; port=3006; tags='^[0-9a-f]{40}$' ;;
  *) echo "Unexpected deployment target or image tag" >&2; exit 1 ;;
esac
test "$IMAGE" = ghcr.io/gooselabs-x/gooseui
printf '%s\n' "${TAG#preview-}" | grep -Eq '^[0-9a-f]{40}$'

# Keep Docker credentials isolated when both branches deploy at once.
DOCKER_CONFIG=$(mktemp -d)
export DOCKER_CONFIG
trap 'rm -rf "$DOCKER_CONFIG"' EXIT
printf '%s' "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
docker pull "$IMAGE:$TAG"
docker logout ghcr.io
unset GHCR_TOKEN

ready() {
  test "$(curl -sS --max-time 5 -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port$1")" = "$2"
}

healthy() {
  ready / 200 || return 1
  if [ "$GOOSE_DEPLOY_ENV" = preview ]; then
    ready /ru/docs/pages 200 || return 1
    for slug in shop dental bistro photo saas; do
      ready "/examples/$slug" 200 || return 1
    done
  else
    ready /ru/docs/pages 404 || return 1
    ready /examples/shop 404 || return 1
  fi
}

old=
if docker inspect "$name" >/dev/null 2>&1; then
  old=$(docker inspect -f '{{.Image}}' "$name")
  docker tag "$old" "$name:previous"
  docker stop "$name"
  docker rm "$name"
fi

start_site() {
  docker run -d --name "$name" --restart unless-stopped \
    -p "127.0.0.1:$port:3006" "$1"
}

# The three newest images of this environment stay for a manual rollback, older ones only fill the disk
remove_old_images() {
  docker images "$IMAGE" --format '{{.Tag}}' | grep -E "$tags" | tail -n +4 |
    xargs -r -I{} docker rmi "$IMAGE:{}" >/dev/null 2>&1 || true
}

if start_site "$IMAGE:$TAG"; then
  for attempt in $(seq 1 25); do
    if healthy; then
      remove_old_images
      echo "Deployed $name at $TAG"
      exit 0
    fi
    sleep 2
  done
fi

echo "Health check failed for $name" >&2
docker logs --tail 30 "$name" || true
docker rm -f "$name" || true
if [ -n "$old" ]; then
  start_site "$old"
  echo "Restored $name from $old"
fi
exit 1

#!/usr/bin/env bash
# Finds, creates or deletes the Neon branch behind one feature branch's
# preview (design Decision 15). Needs NEON_API_KEY and NEON_PROJECT_ID.
#
#   neon-branch.sh ensure NAME PARENT   creates NAME from PARENT unless it
#                                       exists, then prints its direct
#                                       connection URI on stdout
#   neon-branch.sh delete NAME          deletes NAME if it exists
#
# Progress goes to stderr; only the URI goes to stdout, so a caller can
# capture and mask it without it ever being printed.
set -euo pipefail
# Without this, bash ignores errors inside $(...), and a failed call in
# create_branch would carry on with an id of "null".
shopt -s inherit_errexit

: "${NEON_API_KEY:?NEON_API_KEY is not set}"
api="https://console.neon.tech/api/v2/projects/${NEON_PROJECT_ID:?NEON_PROJECT_ID is not set}"
readonly READY_CHECKS=30 READY_CHECK_SECONDS=2

# neon METHOD PATH [JSON]: one API call; fails with Neon's error body.
neon() {
  local args=(--fail-with-body --silent --show-error -X "$1"
    -H "Authorization: Bearer $NEON_API_KEY" -H "Accept: application/json")
  if [ $# -ge 3 ]; then args+=(-H "Content-Type: application/json" --data "$3"); fi
  curl "${args[@]}" "$api$2"
}

# branch_id NAME: the branch's id, or nothing if there is no such branch.
branch_id() {
  neon GET /branches | jq -r --arg name "$1" '.branches[] | select(.name == $name) | .id'
}

# A new branch's compute is still starting; connecting before it is ready
# can fail, so wait for Neon to report the branch ready.
wait_until_ready() {
  local state=""
  for _ in $(seq "$READY_CHECKS"); do
    state=$(neon GET "/branches/$1" | jq -r .branch.current_state)
    if [ "$state" = ready ]; then return; fi
    sleep "$READY_CHECK_SECONDS"
  done
  echo "::error::Neon branch $1 is still '$state' after $((READY_CHECKS * READY_CHECK_SECONDS)) s." >&2
  exit 1
}

create_branch() {
  local name=$1 parent=$2 parent_id body id
  parent_id=$(branch_id "$parent")
  if [ -z "$parent_id" ]; then
    echo "::error::Neon has no '$parent' branch to copy for '$name'." >&2
    exit 1
  fi
  body=$(jq -n --arg name "$name" --arg parent "$parent_id" \
    '{branch: {name: $name, parent_id: $parent}, endpoints: [{type: "read_write"}]}')
  id=$(neon POST /branches "$body" | jq -er .branch.id)
  wait_until_ready "$id"
  echo "Created Neon branch '$name' from '$parent'." >&2
  printf '%s' "$id"
}

ensure() {
  local name=$1 parent=$2 id database
  id=$(branch_id "$name")
  if [ -n "$id" ]; then
    echo "Reusing Neon branch '$name'." >&2
  else
    id=$(create_branch "$name" "$parent")
  fi
  database=$(neon GET "/branches/$id/databases" \
    | jq -ce '.databases | if length == 1 then .[0] else error("expected one database, found \(length)") end')
  neon GET "/connection_uri?branch_id=$id&database_name=$(jq -r .name <<<"$database")&role_name=$(jq -r .owner_name <<<"$database")&pooled=false" \
    | jq -er .uri
}

delete() {
  local name=$1 id
  id=$(branch_id "$name")
  if [ -z "$id" ]; then
    echo "No Neon branch '$name'; nothing to delete." >&2
    return
  fi
  neon DELETE "/branches/$id" >/dev/null
  echo "Deleted Neon branch '$name'." >&2
}

case "${1:-}" in
  ensure) ensure "${2:?branch name}" "${3:?parent branch name}" ;;
  delete) delete "${2:?branch name}" ;;
  *)
    echo "usage: neon-branch.sh ensure NAME PARENT | delete NAME" >&2
    exit 2
    ;;
esac

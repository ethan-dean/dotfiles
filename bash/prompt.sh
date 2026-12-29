#################################################################################
# Minimal two-line prompt, in the style of the zsh one (Pure):
#
#   ~/projects/thing main*
#   ❯
#
# The branch only shows inside a repo, with * if there are uncommitted changes.
# The ❯ turns red when the last command failed.

# Current branch, or @commit when HEAD is detached
__prompt_git() {
  local branch
  branch=$(git symbolic-ref --quiet --short HEAD 2>/dev/null) ||
    branch=@$(git rev-parse --short HEAD 2>/dev/null) || return
  [[ -n $(git --no-optional-locks status --porcelain 2>/dev/null) ]] && branch+='*'
  printf ' %s' "$branch"
}

# Must run first in PROMPT_COMMAND, while $? is still the last command's
__prompt_status() {
  local status=$?
  __prompt_color=35
  ((status == 0)) || __prompt_color=31
  return $status
}

if [[ ${PROMPT_COMMAND-} != *__prompt_status* ]]; then
  PROMPT_COMMAND="__prompt_status${PROMPT_COMMAND:+;$PROMPT_COMMAND}"
fi

PS1='\n\[\e[34m\]\w\[\e[90m\]$(__prompt_git)\[\e[0m\]\n\[\e[${__prompt_color}m\]❯\[\e[0m\] '
# Over SSH, also say which machine this is
[[ -z ${SSH_CONNECTION-} ]] || PS1='\n\[\e[90m\]\u@\h \[\e[34m\]\w\[\e[90m\]$(__prompt_git)\[\e[0m\]\n\[\e[${__prompt_color}m\]❯\[\e[0m\] '

#################################################################################
# Basic needs for shell

# Ctrl+K / Ctrl+J: previous / next history entry starting with what's typed
# (only where there is line editing to bind them in)
if [[ -o emacs || -o vi ]]; then
  bind '"\C-k": history-search-backward'
  bind '"\C-j": history-search-forward'
fi

Read ~/.config/herdr-app/AGENTS.md, then tell me what you can change in Herdr.

## On NixOS: making a change permanent

On NixOS, Home Manager links the synced files in `~/.config/herdr-app` read-only from https://github.com/ethan-dean/dotfiles. A change made only in `~/.config/herdr-app` is temporary or is not synced, and replacing a link with a regular file is undone by the next rebuild.

1. Make the change in a clone of the dotfiles repo (`~/dotfiles`), under `herdr-app/`. Try it before pushing with `sudo nixos-rebuild switch --flake /etc/nixos --override-input dotfiles path:$HOME/dotfiles`.
2. When I approve, commit and push the dotfiles repo.
3. Run `rebuild-dotfiles`, which needs a clean `/etc/nixos`. It locks the new dotfiles commit, switches, and commits and pushes `flake.lock`.
4. A new file also needs an entry (with `force = true`) in `/etc/nixos/modules/herdr.nix`. Add it after step 3, so the locked dotfiles commit already has the file, then run `rebuild -s -n`.

`rebuild -s -n` doesn't need a `sudo` password, so run it yourself rather than asking me to. It commits and pushes `/etc/nixos`.

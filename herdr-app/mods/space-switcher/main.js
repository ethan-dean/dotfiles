// Ctrl+Tab through the last used spaces, like a window switcher. One copy stays
// in the layout and remembers the order; a second, the popup it opens, waits for
// Ctrl to be let go and then shows the chosen space.

import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { spaces, run, theme, props, shared, setShared, openOverlay, closeOverlay, nextCommand } from "herdr";

const LIMIT = 5;
const RECENT = "space-switcher.recent";
const SESSION = "space-switcher.session";

// Most recent first, the shown space at the front, closed spaces dropped.
function recent() {
  const all = spaces();
  const ids = all.map((s) => s.id);
  const shown = all.find((s) => s.active)?.id;
  const kept = (shared(RECENT) ?? []).filter((id) => id !== shown);
  // While another machine's spaces are loading they're missing, so keep their ids.
  const order = shown ? [shown, ...kept] : kept;
  return { order, live: order.filter((id) => ids.includes(id)), ids };
}

export default class SpaceSwitcher extends View {
  init(_props, cx) {
    this.popup = Boolean(props()?.overlay);
    this.tracker = Boolean(props()?.tracker);
    if (this.popup) {
      this.handle = cx.focus_handle();
      this.handle.focus();
      return;
    }
    // Herdr may start other copies; only the layout's own one keeps the order.
    if (!this.tracker) return;
    setShared(SESSION, null);
    cx.spawn(async (cx) => {
      for (;;) {
        const command = await nextCommand();
        if (command === "next") this.step(1);
        else if (command === "prev") this.step(-1);
        cx.notify();
      }
    });
  }

  step(by) {
    const session = shared(SESSION);
    if (session) {
      const n = session.list.length;
      setShared(SESSION, { ...session, index: (session.index + by + n) % n });
      return;
    }
    const { live, ids } = recent();
    // Spaces not visited yet fill the rest of the list, in sidebar order.
    const list = [...live, ...ids.filter((id) => !live.includes(id))].slice(0, LIMIT);
    if (list.length < 2) return;
    setShared(SESSION, { list, index: by > 0 ? 1 : list.length - 1 });
    openOverlay({ mod: "space-switcher", kind: "dialog", width: 360 });
  }

  finish() {
    const session = shared(SESSION);
    if (!session) return;
    setShared(SESSION, null);
    closeOverlay(props().overlay);
    run("space.select", { id: session.list[session.index] });
  }

  // Esc or a click outside closes the popup without switching.
  async close() {
    if (this.popup) setShared(SESSION, null);
  }

  render() {
    if (!this.popup) {
      if (!this.tracker) return div();
      // Note the order here: this redraws whenever the shown space changes.
      const { order } = recent();
      if (!shared(SESSION) && order.join() !== (shared(RECENT) ?? []).join()) setShared(RECENT, order.slice(0, 50));
      return div();
    }
    const t = theme();
    const session = shared(SESSION);
    const byId = new Map(spaces().map((s) => [s.id, s]));
    return v_flex()
      .id("space-switcher")
      .track_focus(this.handle)
      .w_full()
      .p(8)
      .gap(2)
      .bg(t.popover)
      .text_size(13)
      // Ctrl is still held, so this is Ctrl+Escape, which Herdr doesn't close on.
      .on_key_down((e, cx) => {
        if (e.key !== "escape") return;
        cx.stop_propagation();
        setShared(SESSION, null);
        closeOverlay(props().overlay);
      })
      .on_modifiers_changed((e) => {
        if (!e.modifiers.control) this.finish();
      })
      .on_key_up((e) => {
        if (!e.modifiers.control) this.finish();
      })
      .children((session?.list ?? []).map((id, i) =>
        h_flex()
          .id(`ss-${id}`)
          .h(32)
          .px(10)
          .rounded(7)
          .items_center()
          .text_color(i === session.index ? t.foreground : t.muted)
          .when(i === session.index, (el) => el.bg(t.selected))
          .child(div().flex_1().truncate().child(byId.get(id)?.name ?? "closed"))));
  }
}

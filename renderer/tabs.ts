export function setupTabs(list: HTMLElement) {
  const tabs = Array.from(
    list.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
  );

  function select(active: HTMLButtonElement) {
    for (const tab of tabs) {
      const selected = tab === active;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute("aria-selected", String(selected));
      document.getElementById(tab.getAttribute("aria-controls")!)!.hidden =
        !selected;
    }
  }

  select(
    tabs.find((tab) => tab.getAttribute("aria-selected") === "true") ?? tabs[0],
  );
  tabs.forEach((tab, index) => {
    tab.onclick = () => select(tab);
    tab.onkeydown = (event) => {
      const targets: Record<string, number> = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      const target = tabs[targets[event.key]];
      if (!target) return;
      event.preventDefault();
      select(target);
      target.focus();
    };
  });
}

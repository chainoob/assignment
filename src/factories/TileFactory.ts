import { Person } from "../types/Person";

export function formatNetWorth(value: number): string {
  if (value >= 1e9) {
    return `$${(value / 1e9).toFixed(1)}B`;
  }
  if (value >= 1e6) {
    return `$${(value / 1e6).toFixed(1)}M`;
  }
  if (value >= 1e3) {
    return `$${(value / 1e3).toFixed(1)}K`;
  }
  return `$${value.toLocaleString()}`;
}

export function getColorClass(netWorth: number): string {
  if (netWorth > 200000) {
    return "border-emerald-500/40 bg-emerald-950/90 text-emerald-200 hover:shadow-[0_0_15px_rgba(16,185,129,0.35)]";
  } else if (netWorth >= 100000) {
    return "border-amber-500/40 bg-amber-950/90 text-amber-200 hover:shadow-[0_0_15px_rgba(245,158,11,0.35)]";
  }
  return "border-red-500/40 bg-red-950/90 text-red-200 hover:shadow-[0_0_15px_rgba(239,68,68,0.35)]";
}

export class TileFactory {
  /**
   * Generates a raw DOM Node with associated classes, styles and interaction listeners.
   */
  public static create(person: Person, colorClass: string): HTMLElement {
    const el = document.createElement("div");
    this.update(el, person, colorClass);
    el.setAttribute("data-id", person.id);

    // Bind event handlers directly to elements
    el.addEventListener("mouseenter", TileFactory.handleHoverEnter);
    el.addEventListener("mouseleave", TileFactory.handleHoverLeave);

    return el;
  }

  /**
   * Updates an existing DOM Node in-place.
   */
  public static update(el: HTMLElement, person: Person, colorClass: string): void {
    // Applied CSS containment for paint and layout isolation
    el.style.contain = "layout style paint";
    el.className = `w-[120px] h-[160px] p-3 flex flex-col justify-between rounded border transition-all duration-300 select-none cursor-default ${colorClass}`;

    const initials = this.getInitials(person.name);
    const photoOrInitialsHtml = person.photo
      ? `<div class="flex justify-center my-1">
           <img src="${person.photo}" alt="${person.name}" class="w-10 h-10 rounded-full object-cover border border-white/20" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='block';" />
           <div class="hidden text-center font-extrabold text-2xl tracking-wider opacity-90 font-mono">${initials}</div>
         </div>`
      : `<div class="text-center font-extrabold text-2xl tracking-wider opacity-90 my-1 font-mono">${initials}</div>`;

    el.innerHTML = `
      <div class="flex justify-between items-center text-[9px] font-semibold tracking-wider opacity-85 uppercase truncate">
        <span class="truncate max-w-[70px] text-white">${person.country}</span>
        <span class="text-[7px] border border-current px-1 rounded opacity-65 font-mono">USD</span>
      </div>
      ${photoOrInitialsHtml}
      <div class="text-center space-y-0.5">
        <div class="text-[10px] font-bold truncate text-white leading-tight">${person.name}</div>
        <div class="text-[8px] truncate text-zinc-400 leading-none">${person.company}</div>
        <div class="text-xs font-extrabold font-mono tracking-tight mt-1 text-white opacity-95">
          ${formatNetWorth(person.netWorth)}
        </div>
      </div>
    `;
  }

  private static getInitials(fullName: string): string {
    const parts = fullName.split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return fullName.substring(0, 2).toUpperCase();
  }

  private static handleHoverEnter(e: Event) {
    const target = e.currentTarget as HTMLElement;
    target.style.transform = "scale(1.08)";
    target.style.transition = "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
  }

  private static handleHoverLeave(e: Event) {
    const target = e.currentTarget as HTMLElement;
    target.style.transform = "scale(1)";
  }

  /**
   * Safe execution cleanup method to unbind events before deleting nodes
   */
  public static destroy(el: HTMLElement) {
    el.removeEventListener("mouseenter", TileFactory.handleHoverEnter);
    el.removeEventListener("mouseleave", TileFactory.handleHoverLeave);
    el.remove();
  }
}

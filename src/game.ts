export type Icon = "gift" | "arrow" | "boy" | "heart" | "star" | "snow" | "clover" | "spiral" | "tree";
export interface GameEvent { title: string; action: string; icon: Icon }

const start: GameEvent = { title: "Подарочный старт", action: "Подарки в центр! Начиная с последнего бросавшего, выбираем любой подарок по кругу.", icon: "gift" };
const circle: GameEvent = { title: "Движение по кругу", action: "Все передают подарки соседу справа.", icon: "arrow" };

export const EVENTS: Record<number, GameEvent> = {
  2: start, 3: start, 4: circle, 5: circle,
  6: { title: "Мальчики в деле", action: "Подарками по кругу обмениваются только мальчики.", icon: "boy" },
  7: { title: "Свободный выбор", action: "Выбирай подарок по вкусу и меняйся!", icon: "star" },
  8: { title: "Девочки в деле", action: "Подарками по кругу обмениваются только девочки.", icon: "heart" },
  9: { title: "Заморозка", action: "Заморозь свой подарок на ход.", icon: "snow" },
  10: { title: "Удача любит смелых", action: "Ещё один бросок на удачу!", icon: "clover" },
  11: { title: "Слепой обмен", action: "Закрой глаза, вертись и выбирай случайно, с кем обменяться!", icon: "spiral" },
  12: { title: "Финал!", action: "Конец игры! Открываем подарки, которые у нас в руках.", icon: "tree" },
};

/** Честный d6: отбрасываем значения, дающие перекос по остатку. */
export function rollDie(): number {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / 6) * 6;
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return (buf[0] % 6) + 1;
}

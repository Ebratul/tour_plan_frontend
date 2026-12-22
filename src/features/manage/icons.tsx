import { Bag, Bed, BookOpen, BowlFood as Bowl, Buildings, Bus, Calendar, Camera, ClockCounterClockwise, CookingPot, Door, ForkKnife, Gear, ListBullets, MapPin, MapTrifold, Path, Pulse, SquaresFour, Ticket, Users } from "@phosphor-icons/react";

export const ICONS = { users: Users, map: MapTrifold, mapPin: MapPin, camera: Camera, bowl: Bowl, book: BookOpen, bed: Bed, door: Door, calendar: Calendar, fork: ForkKnife, list: ListBullets, pot: CookingPot, bag: Bag, buildings: Buildings, bus: Bus, route: Path, ticket: Ticket, gear: Gear, pulse: Pulse, grid: SquaresFour, audit: ClockCounterClockwise } as const;
export type IconName = keyof typeof ICONS;

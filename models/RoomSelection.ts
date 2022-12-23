import { StoredObservable } from "./Observer";

/**
 * All possible rooms
 */
export const rooms = <const> ["Info", "Mathe"];
export type Room = typeof rooms[number];
export function isRoom(value: any): value is Room {
    return !!rooms.find(i => i === value)
}

const ROOM_KEY = "selected_room"

/**
 * The RoomSelection stores the selected room of a user.
 * It automatically shares the selection across all modules and saves and loads its content from the localstorage of the browser,
 * therefore survives refreshes.
 * It may savely be used during SSR, however the selection does not get saved due to the lack of a localstorage on the server.
 *
 * As the RoomSelection is unique among all pages, it is a Singleton.
 *
 * @author Patrick Schneider
 */
export class RoomSelection extends StoredObservable<Room> {
    static #instance: RoomSelection

    private constructor() {
        super(
            ROOM_KEY, 
            () => window.localStorage,
            value => value,
            value => isRoom(value) ? value : "Info"
        )
        RoomSelection.#instance = this
    }

    /**
   * Retreive the instance of the room selection.
   * @returns the one and only instance
   */
    public static getInstance(): RoomSelection {
        return RoomSelection.#instance || new RoomSelection()
    }
}
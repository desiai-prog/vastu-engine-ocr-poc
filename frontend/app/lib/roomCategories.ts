export interface RoomCategory {
  group: string;
  rooms: string[];
}

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    group: "Core Rooms",
    rooms: ["Kitchen", "Living Room", "Dining Room", "Entrance", "Pooja Room", "Staircase"],
  },
  {
    group: "Bedrooms",
    rooms: ["Master Bedroom", "Bedroom", "Kids Room", "Guest Room", "Walk-in Closet", "Wardrobe", "Dressing Room"],
  },
  {
    group: "Bathrooms",
    rooms: ["Bathroom", "Toilet", "Powder Room"],
  },
  {
    group: "Amenities",
    rooms: ["Gym", "Pool", "Study", "Library", "Home Theatre"],
  },
  {
    group: "Other",
    rooms: ["Balcony", "Store", "Utility", "Garage", "Staircase", "Lobby", "Corridor"],
  },
];

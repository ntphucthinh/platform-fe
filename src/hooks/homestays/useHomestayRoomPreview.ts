import { useState, useMemo } from "react";
import type { IHomestayItem, HomestayRoom } from "@/types/pages/homestay/homestay";
import { useDefaultNoImage } from "@/hooks/common/useDefaultNoImage";
import {
  sortHomestayRooms,
  resolveRoomGalleryMedia,
} from "@/utils/homestayUtils";

export function useHomestayRoomPreview(homestay?: IHomestayItem | null) {
  const defaultNoImage = useDefaultNoImage();
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);

  const rooms = useMemo(
    () => sortHomestayRooms(homestay?.rooms),
    [homestay?.rooms],
  );

  const activeRoom: HomestayRoom | null = useMemo(() => {
    if (rooms.length === 0) return null;
    return rooms.find((room) => room.id === selectedRoomId) ?? rooms[0];
  }, [rooms, selectedRoomId]);

  const { roomImages, mainImage } = useMemo(
    () => resolveRoomGalleryMedia(activeRoom, defaultNoImage),
    [activeRoom, defaultNoImage],
  );

  return {
    rooms,
    activeRoom,
    selectedRoomId,
    setSelectedRoomId,
    roomImages,
    mainImage,
  };
}

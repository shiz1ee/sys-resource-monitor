import { useState, useEffect } from "react";
import { getStorageInfo } from "../utils/storage";

export function useStorage() {
    const [drives, setDrives] = useState<
        Awaited<ReturnType<typeof getStorageInfo>>
    >([]);

    useEffect(() => {
        async function updateStorage() {
            const data = await getStorageInfo();
            setDrives(data);
        }

        updateStorage();

        const interval = setInterval(updateStorage, 5000);

        return () => clearInterval(interval);
    }, []);

    return drives;
}
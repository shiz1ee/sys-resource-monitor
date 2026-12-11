import { useState, useEffect } from "react";
import { getStorageInfo } from "../utils/storage";

export function useStorage() {
    const [drives, setDrives] = useState<
        Awaited<ReturnType<typeof getStorageInfo>>
    >([]);

    useEffect(() => {
        let active = true;

        let timer: ReturnType<typeof setTimeout> | undefined;

        async function updateStorage() {
            try {
                const data = await getStorageInfo();

                if (active) {
                    setDrives(data);
                }
            } catch {
                if (active) {
                    setDrives([]);
                }
            } finally {
                if (active) {
                    timer = setTimeout(updateStorage, 10000);
                }
            }
        }

        void updateStorage();

        return () => {
            active = false;

            if (timer !== undefined) {
                clearTimeout(timer);
            }
        };
    }, []);

    return drives;
}
import si from "systeminformation";

export async function getStorageInfo() {
    return await si.fsSize();
}


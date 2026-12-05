import si from "systeminformation";

export async function getStorageInfo() {
    return await si.fsSize();
}

export async function getDiskStats() {
    return await si.fsStats();
}
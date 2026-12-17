import { SetMetadata } from "@nestjs/common";

export const MASTER_ONLY_KEY = "masterOnly";

// cuma akun master, admin biasa dapat 403
export const MasterOnly = () => SetMetadata(MASTER_ONLY_KEY, true);

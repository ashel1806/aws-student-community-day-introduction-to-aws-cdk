import * as dotenv from "dotenv";

dotenv.config();

export type Config = {
  STAGE: string;
};

export const getConfig = (): Config => {
  return {
    STAGE: process.env.STAGE!,
  };
};

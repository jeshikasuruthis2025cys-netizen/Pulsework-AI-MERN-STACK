import "dotenv/config";
import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

const openai = apiKey
    ? new OpenAI({ apiKey })
    : null;

export default openai;
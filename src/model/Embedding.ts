import {OpenAI} from "openai";

const agent = new OpenAI({
    apiKey: process.env.BAILIAN_MODEL_KEY,
    baseURL: process.env.BAILIAN_MODEL_BASE_URL,
})

class Embedding {
    static #model = new OpenAI({
        apiKey: process.env.BAILIAN_MODEL_KEY,
        baseURL: process.env.BAILIAN_MODEL_BASE_URL,
    });


    static async getEmbedding(input:string) {
        const result = await Embedding.#model.embeddings.create({
            model: process.env.BAILIAN_MODEL_ENDPOINT as string,
            input,
        })
        return result;
    }

}

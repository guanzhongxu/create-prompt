import "dotenv/config"
import Chat from "./model/Chat.js";
import readline from "./utils/readline.js";



const main = async () => {
    while (true) {
        const prompt = await readline("请输入您的提示词：");
        const result = await Chat.promptOptimization(prompt, (message) => {
            process.stdout.write(message);
        });
        console.log("提示词优化结果：" + result);
    }
}

main()
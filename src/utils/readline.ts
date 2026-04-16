import {createInterface} from "readline/promises"

const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
})

export default (question = "请输入您的问题：") => {
    return rl.question(question);
}

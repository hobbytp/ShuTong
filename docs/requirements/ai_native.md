
## UI设计

通过chatbot自动跳转到相应的界面进行指导性配置。比如，当用户问“如何给OCR配置云端OCR服务”，chatbot会跳转到OCR配置界面，并给出相应的提示。”

用户问“Timeline如何工作，有哪些配置？”， 界面会跳转到Timeline的界面对相应的显示UI进行介绍，并提示用户理解完后是否需要跳转到配置界面进行配置。待用户点击确认后，界面会跳转到相应的配置界面进行配置。




## Agent Skills 支持

对tool的支持升级到对Agent skills的支持。
可以参考gemini CLI, codex CLI, Qwen CLI的实现。
可以参考LangChain Deep Agent（目前它支持自己的middleware，好像没有支持agent skills）
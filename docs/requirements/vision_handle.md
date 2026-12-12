

## 抓屏处理
抓屏后，处理分为两个维度：
1. 粗略识别，对于大体知道用户在做什么就足够了，具体信息需要使用OCR。
2. OCR识别，识别屏幕上的具体信息。这个可以依赖云服务，或者本地服务。本地服务需要GPU才能提高性能。


## 截屏处理
用户只是想识别屏幕的一小块区域，先使用 NativeImage.crop() 裁剪图片后再送入 OCR，速度会呈线性提升。


## OCR部分

### 需求
OCR主要是在一些特殊场景中才需要：

1. 对关键帧的文字部分的提取的加强。（当前Timeline的OCR用法）
2. 用户上传图片进行分析。（类似monica的上传图片分析功能）
3. 用户主动发起截屏（快捷键，或用鼠标框选）。


### OCR Prompt


### local OCR




### 大模型OCR


#### Qwen OCR

https://help.aliyun.com/zh/model-studio/qwen-vl-ocr?spm=a2c4g.11186623.help-menu-2400256.d_0_3_2.a3b3276cvKlcvG&scm=20140722.H_2860683._.OR_help-T_cn~zh-V_1


#### 界面交互专用模型：GUI Plus
这个主要是用来做界面交互的，比如点击、输入、滚动等。ShuTong应该用不上。

qwen的gui-plus. https://help.aliyun.com/zh/model-studio/gui-automation?spm=a2c4g.11186623.help-menu-2400256.d_0_3_3.666611316HTTMt&scm=20140722.H_2997010._.OR_help-T_cn~zh-V_1





#### DeepSeek OCR
https://help.aliyun.com/zh/model-studio/deepseek-vl-ocr?spm=a2c4g.11186623.help-menu-2400256.d_0_3_2.63202740cvKlcvG&scm=20140722.H_2860683._.OR_help-T_cn~zh-V_1
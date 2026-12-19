# 2026 年 12 月 19 日价格文档依据

本次以两个仓库 `preview` 的远端分支和本地 HEAD 比对，提交一致。价格字段及套餐规则按代码核对，生产部署进度单独记录。API 和主站当前工作区的文案修改没有作为已上线事实。

| 依据 | 已核对的行为 |
| --- | --- |
| [报价数据](https://github.com/senjianlu/cscheap-api/blob/92273621b1468b5e391adb17e9a56108d507d703/apps/api/cscheap_api/prices/repository.py) 与 [字段定义](https://github.com/senjianlu/cscheap-api/blob/92273621b1468b5e391adb17e9a56108d507d703/apps/api/cscheap_api/prices/schemas.py) | 对市场报价分别判断来源选择、在售状态和可用金额。下架后标价和三项金额为空。报价、库存和变动各有时间。 |
| [价格路由](https://github.com/senjianlu/cscheap-api/blob/92273621b1468b5e391adb17e9a56108d507d703/apps/api/cscheap_api/routes/prices.py) 与 [计费元数据](https://github.com/senjianlu/cscheap-api/blob/92273621b1468b5e391adb17e9a56108d507d703/apps/api/cscheap_api/endpoint_meta.py) | 单件空结果和 404、批量顺序和计费、快照时效与格式检查先于 ETag 和余额判断。下载按游戏、方向和币种保存文件与标签。 |
| [挂刀字段](https://github.com/senjianlu/cscheap-api/blob/92273621b1468b5e391adb17e9a56108d507d703/apps/api/cscheap_api/balance/schemas.py) | 以 Steam 在售标价估算出售后余额。买入与 Steam 两端独立确认。实际成交及可提现金额另计。 |
| [主站报价展示](https://github.com/senjianlu/cscheap-frontend/blob/0484c1fe899e146fb66739afcddd91f1c0943d9f/docs/decisions/0111-quote-selection.md) | 缺少确认时间时允许为空。可查看的备用报价不参加最优价比较。 |
| [费率说明](https://github.com/senjianlu/steammarket-refinery/blob/bc8b02150429ca132984b61025a0fdb956de4996/docs/architecture/06-fees.md) | 充值、销售、提现的适用范围不同。三项金额各自可能不可算。 |

手写文档 16 篇，每篇英、简中、俄三语。报价方法页从查价、挂刀和三篇开发教程互链。批量示例的 30 分钟上限是示例条件。服务端可选用的报价仍可能因本地提醒规则而被跳过。

版本包通过主站 `docs:check-api-refs` 核对了 87 处引用、15 个不同的操作标识符。三篇开发教程的 Markdown 由主站从已发布正文生成，不另存第二套手写内容。

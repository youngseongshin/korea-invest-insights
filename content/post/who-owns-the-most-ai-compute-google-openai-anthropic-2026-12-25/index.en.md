---
title: "Google Owns the Most AI Chips. OpenAI and Anthropic Mostly Rent Theirs"
date: 2026-12-25T19:08:00+09:00
lastmod: 2026-12-25T19:08:00+09:00
categories: ["Exclusive Analysis", "AI"]
tags: ["Google", "Microsoft", "OpenAI", "Anthropic", "SpaceX", "AI chips", "TPU", "Nvidia", "data centers"]
slug: "who-owns-the-most-ai-compute-google-openai-anthropic-2026-12-25"
description: "Google owns about 12.3 million H100-equivalent AI chips at the end of 2026, 1.7 times Microsoft. OpenAI and Anthropic, the top two labs in one chip-based estimate, rent most of theirs. Two variables could change the ranking by 2028."
image: "cover.en.png"
draft: false
---

- December 25, 2026 · Sources: Epoch AI, the CTS net assessment of US and Chinese AI compute, Fractual, company filings, and our own simulation.
- Google owns about 12.3 million H100-equivalent AI chips at year-end 2026 (90% range 10.3 to 14.8 million). Microsoft is second at about 7.0 million.
- CTS estimates that OpenAI and Anthropic can each draw on about 4.5 million, the most among frontier labs. Fractual attributes 83% of the two labs’ capacity to five large providers.

Ask which company has the most AI compute and you can get three different answers, all of them right. Google owns the most AI chips. Amazon may run the most data center power once ordinary servers are included. Among the labs building frontier models, OpenAI and Anthropic have the most to work with when you count chips.

The gap between owning and using is the part that matters for investors. OpenAI and Anthropic rent most of their compute, so their growth depends on someone else’s delivery schedule. Google sits on both sides: it owns the chips, trains its own models on them, and rents capacity to Anthropic.

## Google leads because it does not rely on Nvidia alone

The ranking below adds up the AI chips each company has bought to date, converted into Nvidia H100 equivalents. No large company discloses its chip count, so these are estimates. Read the range along with the midpoint.

| Rank | Company | Owned, end of 2026 (H100e) | 90% range | End of 2025 |
|---:|---|---:|---:|---:|
| 1 | Google | 12.3M | 10.3M–14.8M | 5.1M |
| 2 | Microsoft | 7.0M | 5.0M–9.8M | 3.4M |
| 3 | Amazon | 5.7M | 4.4M–7.9M | 2.5M |
| 4 | Meta | 5.0M | 3.5M–7.4M | 2.3M |
| 5 | SpaceX | 3.0M | 1.5M–5.5M | 0.6M |
| 6 | Oracle | 2.8M | 1.7M–4.9M | 1.1M |
| 7 | CoreWeave | 1.9M | 1.1M–3.8M | 0.8M |

![Google’s estimated range for year-end 2026 sits above every other company’s range. Google is at 12.3 million H100 equivalents, Microsoft at 7.0 million, Amazon at 5.7 million.](/post-assets/who-owns-the-most-ai-compute-google-openai-anthropic-2026-12-25/own.en.png)

The difference is the scale of Google’s own silicon. Nvidia’s output is divided among many buyers. Google stands in that line too, and it also takes delivery of its own TPUs in volume. About 6.7 million H100 equivalents of TPUs came out in 2026. After taking out the units that went to Anthropic and other outside customers, about 5.5 million stayed with Google. Microsoft received about 3.3 million from Nvidia in the same year. Amazon’s Trainium added about 1.5 million. Having its own design does not free Google from shortages, because TPUs draw on the same memory and advanced packaging.

First place is solid. Holding everything else fixed, more than 2.6 million of the chips counted as Google’s would have to belong to Microsoft for the top two to swap. When we loosened the allocation assumptions much further, Google still came first in 91% of simulation runs.

Second place is not solid. Microsoft may have bought more chips than it has switched on. Take the roughly 2 GW of AI power Bloomberg reported in September, add build-out through year-end, and Microsoft’s running chips come to about 2.1 million. On that measure Amazon is the likelier number two.

We share new analyses and Korean market alerts, such as DART earnings flashes and shifts in foreign net buying, on Telegram as they are published. You are welcome to join us at [@korea_invest_insights](https://t.me/korea_invest_insights).

## The leading labs are tenants

Two independent estimates cover how much compute each lab can use. They measure different things, and neither shows how hard the chips are actually working.

| Lab | Chips available, end of 2026 ([CTS](https://techstatecraft.org/compute/), H100e) | 80% range | Power capacity ([Fractual](https://fractual.co/)) |
|---|---:|---:|---:|
| OpenAI | 4.5M | 3.5M–6.0M | 5.7 GW |
| Anthropic | 4.5M | 3.3M–6.3M | 3.8 GW |
| Google DeepMind | 3.5M | 2.0M–5.3M | 4.7 GW |
| Meta’s labs | 2.8M | 1.5M–3.8M | 2.6 GW |
| SpaceXSI (formerly xAI) | 1.8M | 1.1M–2.4M | 2.1 GW |

By chips, OpenAI and Anthropic are tied. By power capacity, OpenAI is ahead and Google DeepMind passes Anthropic. The ranges overlap heavily. DeepMind’s 4.7 GW assumes it gets half of the 9.4 GW Google keeps after supplying the two labs. Swap in Epoch AI’s range for the end of 2025, 32% to 67%, and DeepMind lands between 3.0 and 6.3 GW. The top of that range beats OpenAI. No single winner can be named yet.

Why does Anthropic rank differently in the two sources? It runs heavily on TPUs and Amazon’s Trainium, and the amount of 8-bit math per watt varies by chip. The two sources also differ on delivery timing and on how they split contracts. We could not separate those effects.

This table compares labs, not parent companies. Google also runs search and ads on its chips. We could not confirm how its total compares once the capacity it rents to customers is taken out.

Fractual’s breakdown shows who stands behind the two labs. It assigns 7.9 GW of their combined 9.5 GW to five providers. The split follows who provides the capacity, which can differ from who owns the chips.

![Microsoft supplies 2.2 GW, Amazon 2.1, Oracle 1.4, Google 1.2 and SpaceX 1.0 of the 9.5 GW that OpenAI and Anthropic use together.](/post-assets/who-owns-the-most-ai-compute-google-openai-anthropic-2026-12-25/host.en.png)

Google and SpaceX rent compute to Anthropic while competing with it on models. When supply grows more slowly than demand, a lab’s pace depends on how chip owners split capacity among their own products, other customers and the labs.

Whether labs are actually taking a bigger slice is disputed. Fractual estimates that the five leading labs went from 37% to 49% of power capacity outside Chinese owners in one year. Using CTS’s data, it finds that their share of compute installed outside China slipped from 37% to 34%. Fractual says it could not reconcile the two.

## Who is biggest in each group

| Group | Largest in public data | Size (H100e) | Caveat |
|---|---|---:|---|
| Hyperscalers | Google | 12.3M owned | Microsoft, Amazon, Meta and Oracle follow |
| Frontier labs, by available compute | OpenAI and Anthropic | 4.5M each | OpenAI leads on power |
| Independent labs, by ownership | Anthropic (candidate) | about 0.9M | Finance-leased TPUs. A financing vehicle holds legal title. Range 0.3M–1.5M. OpenAI’s holdings could not be verified, so the two are not compared |
| Neoclouds | CoreWeave (candidate) | 1.9M | Nebius and Crusoe disclose power or buildings, not chips |
| Other enterprises | Tesla (candidate) | 0.2M–0.3M | Our estimate from reports and company statements. Nvidia does not disclose its internal use |
| Governments | US Department of Energy | 0.07M–0.12M | Public supercomputers only. Defense and intelligence systems are not disclosed |

The largest public government fleet is about 1% of Google’s.

## China rents abroad, Korea is mostly plans

CTS estimates that US companies use 81% of the world’s AI compute at the end of 2026 and Chinese companies 9.9%. ByteDance, the largest of the three Chinese platforms with individual estimates, has about 0.58 million H100 equivalents of its own installed. That is 38% of what CoreWeave has running.

ByteDance has access to far more than it owns: about 1.6 million, of which roughly 1.0 million is rented outside China. That route now has a deadline. Since November 19, US rules require a license to ship advanced AI chips to data centers outside the US that give companies headquartered in China, or owned by a parent there, more than about 750 H100 equivalents. Linked sites are counted together. Providers already above that line on November 19 have [until February 17, 2027](https://www.ashurstperkinscoie.com/en/insights/bis-issues-interim-final-rule-restricting-remote-access-to-advanced-us-ai-chips/) to get one. Systems used only for commercial recommendations are exempt if the provider reports them. Huawei Cloud and China’s state telecom carriers do not publish figures, so the top spot inside China stays open.

In Korea, the largest confirmed fleet is the [government’s GPU program](https://msit.go.kr/eng/bbs/view.do?bbsSeqNo=42&mId=4&mPid=2&nttSeqNo=1116&sCode=eng), at about 29,000 H100 equivalents. Naver says it runs about 10,000 of its own. The government and four corporate groups announced plans in October 2025 for 260,000 Nvidia GPUs. At an assumed 2.5 H100 equivalents each, those GPUs would come to about 650,000, or 5% of what Google owns today. Most of the corporate portion is a multi-year plan, not a confirmed order.

## What could unseat Google by 2028

Our baseline keeps Google first at the end of 2027 (29.7 million) and 2028 (51.9 million). Second place in 2028 is a toss-up: the ranges for Anthropic, Microsoft, SpaceX, Meta and Amazon all overlap.

![Baseline path from 2025 to 2028. Google rises to 51.9 million H100 equivalents, Anthropic to 31.7 million, Microsoft to 28.8 million and SpaceX to 28.6 million.](/post-assets/who-owns-the-most-ai-compute-google-openai-anthropic-2026-12-25/path.en.png)

The biggest variable is how fast SpaceX builds. It expects 2.5 to 3 GW at the end of this year and has talked about 13 GW a year later. Nomura’s reported base case is about 7 GW of additions, and close to half of that depends on an Arizona site that does not have its construction permits yet. Our baseline therefore uses a lower range, 2.3 to 6.7 GW, with a midpoint of 4.1 GW.

If SpaceX builds faster than that, Google’s lead shrinks quickly.

| SpaceX adds in 2027 | Passes Google by end of 2027 | By end of 2028, adding the same amount again | By end of 2028, adding about 1.2 times as much |
|---:|---:|---:|---:|
| 7 GW (Nomura’s base case) | 3% | 16% | 30% |
| 8 GW | 15% | 35% | 54% |
| 9 GW | 37% | 56% | 74% |

In the baseline itself, SpaceX passes Google by the end of 2028 in only 3% of runs. The 1.2 times figure is the midpoint our model uses for how build-outs grow from 2027 to 2028.

The second variable is Anthropic’s TPU supply. Broadcom’s CEO [described](https://www.aol.com/articles/broadcom-avgo-q3-2026-earnings-212843000.html) 5 GW for Anthropic in 2027 and another 10 GW in 2028. Put all of it into the model and Anthropic passes Google in 38% of runs. The model fills Anthropic’s order first and leaves Google only a small minimum, and in 21% of runs the 2028 order hits that limit. Count only the runs where Anthropic receives every chip, and the figure falls to 28%. The leases Anthropic has actually signed total about $161 billion, roughly 4.6 GW by our conversion. We could not find the capacity in the contracts. A more cautious path that adds only 3.5 GW over 2027 and 2028 puts Anthropic at about 10.3 million H100 equivalents, far behind Google’s 60.8 million.

The two can stack. Suppose SpaceX adds 7 GW in 2027 and builds faster in 2028 while Anthropic’s full TPU plan is on the books. Google then finishes first in 43% of runs and SpaceX in 42%, which is a tie. Where Anthropic actually receives everything, Google is first in 53%.

One gap in this comparison: Broadcom also forecast 1.3 GW of custom chips for OpenAI in 2027 and more than 5 GW in 2028. We could not confirm whose books they land on, so they are not in OpenAI’s ownership.

These percentages describe how often something happens inside our model. They are not real-world odds.

## The call, and what would flip it

My call: Google owns the most AI chips today, and it is still my baseline for the end of 2028. I hold the first half with high confidence and the second half with less. The lead comes from the scale of its own chips. SpaceX can close it by adding 8 to 9 GW in 2027 and keeping that up in 2028. I found no record of it building at that scale so far.

Owning the most chips is not the same as being the best investment. The owner also carries the depreciation. Renters carry delivery risk instead, and Anthropic also carries depreciation and payment obligations on its finance leases. Companies that rent chips out carry the credit risk of a few very large customers.

| Expected timing | What would change the ranking |
|---|---|
| February 17, 2027 | Chinese customers’ overseas capacity fails to get licenses. ByteDance’s usable compute drops unless it finds replacement capacity. |
| By end of February 2027 | SpaceX reports far more than 2.7 GW running, or secures power and permits to add 7 GW or more in 2027. |
| March 2027 | Broadcom confirms Anthropic’s 5 GW for 2027 is shipping on schedule. |
| First half of 2027 | Epoch AI’s owner data for 2026 closes more than half of the gap between Google and Microsoft. |

If you were running a lab, would you rather own the chips and the depreciation, or rent them from a competitor?

A note on method and interests. H100 equivalents compare peak 8-bit compute, so real output depends on software and utilization. Owner data for 2025 comes from [Epoch AI](https://epoch.ai/data/ai-chip-owners), where the 2025 figure for SpaceX is xAI before the merger; the 2026 to 2028 ownership figures are our estimates and have not been matched to company books. Fractual’s gigawatts count capacity when chips arrive, not electricity consumed. Fractual sells compute capacity, and CTS advocates tighter export controls. An Anthropic AI model wrote this analysis, a Google model helped collect data, and an OpenAI model challenged the conclusions. All three companies appear in the ranking. Anthropic’s leases could be checked in its S-1, while OpenAI has no comparable filing, and that gap may affect the ownership comparison.

This analysis rests on public sources and model assumptions. The author may hold securities mentioned here. It is not a recommendation to buy or sell any security.

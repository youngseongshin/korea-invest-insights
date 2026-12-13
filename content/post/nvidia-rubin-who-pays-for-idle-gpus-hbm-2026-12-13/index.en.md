---
title: "Nvidia Wants to Own the GPUs. Who Pays When They Sit Idle?"
date: 2026-12-13T15:47:00+09:00
lastmod: 2026-12-13T15:47:00+09:00
categories: ["Exclusive Analysis", "Semiconductors"]
tags: ["Nvidia", "SK hynix", "Samsung Electronics", "Vera Rubin", "HBM", "AI infrastructure", "Neoclouds", "ASML"]
slug: "nvidia-rubin-who-pays-for-idle-gpus-hbm-2026-12-13"
description: "A lease can rescue a GPU order even at market rates. The return clause could decide whether Nvidia, a cloud operator or a lender takes the loss. What changes for Korean memory makers?"
image: "cover.en.png"
substack_mode: web_only
draft: false
---

- December 13, 2026 · Nvidia’s SEC filing puts its conditional neocloud service commitments at up to $32 billion.
- In a ₩1 trillion example, leasing cuts the upfront funding gap by 87.5%. The same ratios apply in dollars.
- Lucent once booked a roughly $700 million provision in a single quarter. Its customers’ credit risk had come home.

A cloud operator signs an AI customer, lines up power and books space in a data center. The bank then declines to finance the servers. The customer is ready to pay as soon as the machines run. Neither side can get started.

Now give that operator a lease. The new arrangement can save the order even if Nvidia charges the same rate as the bank. To see who benefits over the next few years, imagine the customer leaving midway through the deal. Who gets the next bill?

## A $32 billion promise can leave the first invoice unpaid

Neoclouds sell access to GPUs. In [Note 10 of its quarterly filing](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm), Nvidia describes agreements to buy computing capacity from these operators. As of October 25, 2026, the maximum was $32 billion. Operators must first secure financing, install the equipment, make it operational and get Nvidia’s acceptance. The vast majority of the commitments had yet to take effect.

That promise can help convince a lender. If the lender still says no, the promise never kicks in.

In [prepared remarks for Congress on December 10](https://www.courthousenews.com/wp-content/uploads/2026/12/jensen-huang-house-intel-cmte-opening-statement.pdf#page=2), Jensen Huang said Nvidia planned to retain ownership of complete Vera Rubin systems throughout their useful lives when supplying regional cloud providers. He gave an export-control reason. The statement did not name every operator or spell out rent, deposits or return rights. Regional providers and neoclouds overlap, but they are different groups. Keeping title for export controls says nothing about how much cash Nvidia will require upfront.

![Two directions of payment. Nvidia buys capacity in existing contracts. Under a possible rental agreement the operator pays Nvidia.](/post-assets/nvidia-rubin-who-pays-for-idle-gpus-hbm-2026-12-13/flows.en.png)

Suppose GPUs cost ₩700 billion, the rest of the site costs ₩300 billion and the operator has ₩200 billion of equity. Buying leaves ₩800 billion to raise. Leasing with no advance payment or deposit leaves ₩100 billion. The difference is the hardware bill deferred. Lifetime savings could be zero.

![The same equity supports two very different upfront funding gaps, ₩800 billion versus ₩100 billion.](/post-assets/nvidia-rubin-who-pays-for-idle-gpus-hbm-2026-12-13/funding.en.png)

[Try the cash-flow calculator. Change the rent or cut the operator’s cash flow and see who absorbs the shortfall.](https://koreainvestinsights.com/post/nvidia-rubin-who-pays-for-idle-gpus-hbm-2026-12-13/#calculator)

## Why would Nvidia ever lend at a discount?

Consider a separate ₩100 billion server purchase. With equal year-end payments over five years and no resale value, a 15% loan costs ₩29.83 billion a year. Pricing a lease to yield 8% on the same sale price gives annual rent of ₩25.05 billion. Both rates are assumptions.

Suppose an investor demands 15% to bear the operator’s credit risk. That is an assumption about the rental stream, not Nvidia’s cost of borrowing. At that rate, the rent is worth only ₩83.96 billion today. If another buyer will pay ₩100 billion in cash, Nvidia gives up ₩16.04 billion in present value. A high chip margin does nothing to close that gap.

Change the alternative to an unsold rack that will age as a new generation arrives. A lower price can now make sense. So can a share of future cloud revenue. Nvidia [described such revenue sharing in July](https://blogs.nvidia.com/blog/nvidia-unlocks-ai-compute-at-scale-capital-partners-to-power-ai-infrastructure-buildout/) and [announced plans with six outside financing partners in August](https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Partners-With-Apollo-BlackRock-Blackstone-Brookfield-Goldman-Sachs-and-KKR-to-Establish-AI-Compute-Infrastructure-Financing-Platforms-to-Mobilize-Over-500-Billion-of-Third-Party-Capital/default.aspx). Neither announcement establishes the terms of a Rubin lease.

## The rent clause moves the loss

Round the annual rent to ₩25 billion. After power, staffing and other operating costs, the site generates ₩27 billion before paying for equipment. That leaves ₩2 billion. A customer leaves and the pre-rent figure falls to ₩20 billion.

![With fixed rent, annual cash after rent drops from positive ₩2 billion to negative ₩5 billion. A reset to ₩15 billion in rent leaves positive ₩5 billion.](/post-assets/nvidia-rubin-who-pays-for-idle-gpus-hbm-2026-12-13/idle.en.png)

In a deliberately sharp reset, rent falls by more than the decline in operating cash. At ₩15 billion in rent, the operator gains ₩10 billion relative to fixed rent. The supplier collects exactly ₩10 billion less. That is the price of protecting the customer in this example.

<!-- blog-only -->
<div id="calculator"></div>
<iframe title="GPU lease cash-flow calculator in billions of Korean won" src="/post-assets/nvidia-rubin-who-pays-for-idle-gpus-hbm-2026-12-13/calculator.en.html" width="100%" height="460" loading="lazy" style="border:0;display:block;width:100%;max-width:100%"></iframe>
<!-- /blog-only -->

A return option changes the problem again. The operator hands the rack back. Now the owner must find another tenant before faster hardware drives down the rent. A lender may provide the cash and still leave Nvidia on the hook if Nvidia guarantees a resale price.

## ASML offers a better guide than the word “lease”

[IBM rented out the 1401](https://www.ibm.com/history/1401) from as little as $2,500 a month after its 1959 launch. [Cisco’s fiscal 2026 filing](https://www.sec.gov/Archives/edgar/data/858877/000085887726000132/csco-20260725.htm) describes mainly sales-type leases averaging four years. A manufacturer can finance customers for decades and still make its living selling equipment.

The closest semiconductor example is [ASML’s 2025 annual report, Note 6](https://www.sec.gov/Archives/edgar/data/937966/000162828026011377/asml-2025xannualxreportx.htm). ASML reported €626.8 million in net finance receivables. It expects customers to buy certain advanced systems after evaluation. Other evaluation machines go out under operating leases. ASML can take them back, use them internally or rework them for resale.

There is a less comfortable precedent. In its [Form 10-Q for the quarter ended June 2001](https://www.sec.gov/Archives/edgar/data/1006240/000095011701500911/a31155.txt), telecom supplier Lucent reported a roughly $700 million provision in the preceding fiscal quarter for doubtful receivables and customer financing, mainly tied to Winstar. That was a provision, not a final cash loss. A supplier that finances a boom can suffer twice when demand turns. New orders dry up and old invoices go unpaid.

Under [US lease accounting](https://occ.gov/publications-and-resources/publications/comptrollers-handbook/files/lease-financing/pub-ch-lease-financing.pdf#page=12), legal ownership alone cannot classify the deal. An investor looking for a financing business should track lease receivables, interest income and credit losses. For an operating lease where Nvidia takes back the rack and bears the risk of a lower resale value, watch equipment on the balance sheet, depreciation and the price earned on the second lease.

## Does SK hynix get a cut of the second rental?

In [a July 10 Bloomberg interview](https://www.youtube.com/watch?v=Gdf3xild0_c), SK Group Chairman Chey Tae-won floated “memory as a service.” He described tailoring the memory mix and software to an application. He called it an idea. He gave no rental price for HBM.

[Rubin uses HBM4](https://developer.nvidia.com/blog/inside-the-nvidia-rubin-platform-six-new-chips-one-ai-supercomputer/). Imagine that the same rack serves two customers in succession. Nvidia might collect rent twice. A memory supplier that sold the HBM once collects nothing extra from the second customer unless it has a separate agreement.

For SK hynix and Samsung Electronics, I would track how many additional racks actually go into service thanks to financing, then look for replacement orders. A second tenant in the same rack can be excellent news for Nvidia and leave Korean memory shipments unchanged.

If you could read just one clause in the first Rubin contract, would you pick the rent, the right to return the rack or the guarantee on its resale price? I would start with the return clause. It tells me who has to find customer number two.

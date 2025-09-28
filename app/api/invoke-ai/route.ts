import { delay } from "@/lib/utils";
import { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";

export const maxDuration = 60; // Set max duration to 60 seconds

type Instruction = {
  channel: string
  trigger: string //T+1h
  content: string
  parameters?: Record<string, any>
}

type Segment = {
  segment_id: string
  defination: string
  instructions: Instruction[]
}

type Campaign = {
  campaign_id: string
  name: string
  status: string
  segments: Segment[]
}

const MOCK_JSON_RESPONSE = JSON.stringify({
  campaign_id: "WJ_Abandon_Cart_Q3_2025",
  name: "WinterJacket_CartRecovery_72hr",
  status: "ReadyToDeploy",
  segments: [
    {
      segment_id: "HighValue_HighIntent",
      definition: "Shopify:Cart_Abandoned AND Website:PageView_Jacket",
      instructions: [
        { channel: "SMS", trigger: "T+1h", content: "10% off your cart. [Link]", parameters: { discount: "SMS10Jacket" } },
        { channel: "Email", trigger: "T+12h", content: "Subject: Stock Running Low!", parameters: { template_id: "Recovery_V2" } }
      ]
    },
    {
      segment_id: "StandardIntent",
      definition: "Shopify:Cart_Abandoned",
      instructions: [
        { channel: "Messenger", trigger: "T+24h", content: "Still thinking? Review items.", parameters: { type: "Reminder" } },
        { channel: "Ads", trigger: "T+72h", content: "Retargeting Ad", parameters: { platform: "Meta" } }
      ]
    }
  ]
}, null, 2);

export const POST = async (req: NextRequest) => {
  try {
    const data = await req.json()
    if(!data.sources || !Array.isArray(data.sources)) throw new Error("Invalid request")
    if(!data.channels || !Array.isArray(data.channels)) throw new Error("Invalid request")
    if(!data.userPrompt) throw new Error("Propmpt not given")

    const segments: Segment[] = []

    for(let source of data.sources) {
      let instructions: Instruction[] = []
      for(let channel of data.channels) {
        instructions.push({
          channel,
          content: `Sample content for ${channel}`,
          trigger: "T+1h"
        })
      }
      segments.push({
        segment_id: source,
        defination: `Sample def for ${source}`,
        instructions 
      })
    }

    const campaign: Campaign = {
      campaign_id: randomUUID(),
      name: "Sample name",
      segments: segments,
      status: "Ready"
    }

    const encoder = new TextEncoder()

    async function* makeIterator() {
      yield encoder.encode(`data: By analysing your ${data.sources.join(", ")} this is what I have constructed.  \n\n`)
      yield encoder.encode(`data: \n\n`)
      yield encoder.encode(`data: \n\n`)
      let jsonString = JSON.stringify(campaign, null, 2)

      const lines = jsonString.split('\n');

      yield encoder.encode(`data: \`\`\`\n\n`)
      for (let i=0, l=lines.length; i<l; i++) {
        // you can yield any string by `yield encoder.encode(str)`, including JSON:
        yield encoder.encode(`data: ${lines[i]}\n\n`)
        await delay(200)
      }
      yield encoder.encode(`data: \`\`\`\n\n`)

      // // optionally, some additional info can be sent here, like
      yield encoder.encode("data: Try a new query \n\n")
    }

    return new Response(iteratorToStream(makeIterator()), {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  }catch(e: any) {
    return Response.json({
      message: e.message
    }, {
      status: 400
    })
  }
}

function iteratorToStream(iterator: any) {
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await iterator.next()

      if (done) {
        controller.close()
      } else {
        controller.enqueue(value)
      }
    },
  })
}
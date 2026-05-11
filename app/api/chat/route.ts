import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { auth } from '@clerk/nextjs/server'
import { tools } from '@/lib/openai/tools'
import { SYSTEM_PROMPT } from '@/lib/openai/system-prompt'
import { fetchLifiQuote } from '@/lib/lifi/client'
import { createServerSupabase } from '@/lib/supabase/server'
import type { ParsedIntent, QuoteSummary } from '@/types'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

type OutputItem =
  | { type: 'message'; content: Array<{ type: string; text?: string }> }
  | { type: 'function_call'; name: string; arguments: string; call_id: string }
  | { type: string }

function extractText(item: { content?: Array<{ type: string; text?: string }> }): string {
  return (item.content ?? [])
    .filter((c) => c.type === 'output_text')
    .map((c) => c.text ?? '')
    .join('')
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      message,
      conversationId,
      fromAddress,
      toAddress,
    }: {
      message: string
      conversationId?: string
      fromAddress?: string
      toAddress?: string
    } = await req.json()

    const supabase = createServerSupabase()

    let convId: string | undefined = conversationId
    let previousResponseId: string | undefined

    if (convId) {
      const { data } = await supabase
        .from('conversations')
        .select('openai_response_id')
        .eq('id', convId)
        .single()
      previousResponseId = data?.openai_response_id ?? undefined
    } else {
      const { data } = await supabase
        .from('conversations')
        .insert({ user_id: userId, title: message.slice(0, 60) })
        .select('id')
        .single()
      convId = data?.id ?? undefined
    }

    if (convId) {
      await supabase.from('messages').insert({
        conversation_id: convId,
        role: 'user',
        content: message,
      })
    }

    let nextInput: unknown[] = [{ role: 'user', content: message }]
    let latestResponseId = ''
    let text = ''
    let lastQuote: QuoteSummary | null = null
    let iterations = 0

    while (iterations < 5) {
      iterations++

      const response = await openai.responses.create({
        model: 'gpt-4.1-mini',
        instructions: SYSTEM_PROMPT,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        input: nextInput as any,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        tools: tools as any,
        previous_response_id: previousResponseId,
        store: true,
        temperature: 0.3,
        truncation: 'auto',
      })

      latestResponseId = response.id
      previousResponseId = response.id

      const functionOutputs: unknown[] = []

      for (const item of response.output as OutputItem[]) {
        if (item.type === 'message') {
          text = extractText(item as { content?: Array<{ type: string; text?: string }> })
        }
        if (item.type === 'function_call') {
          const fc = item as { name: string; arguments: string; call_id: string }
          if (fc.name === 'get_cross_chain_quote') {
            const args: ParsedIntent = JSON.parse(fc.arguments)
            try {
              const quote = await fetchLifiQuote(args, fromAddress, toAddress)
              lastQuote = quote
              functionOutputs.push({
                type: 'function_call_output',
                call_id: fc.call_id,
                output: JSON.stringify(quote),
              })
            } catch (err: unknown) {
              functionOutputs.push({
                type: 'function_call_output',
                call_id: fc.call_id,
                output: JSON.stringify({ error: String(err) }),
              })
            }
          }
        }
      }

      if (functionOutputs.length > 0) {
        nextInput = functionOutputs
        continue
      }
      break
    }

    if (convId) {
      await Promise.all([
        supabase.from('messages').insert({
          conversation_id: convId,
          role: 'assistant',
          content: text,
          quote_data: lastQuote ?? null,
        }),
        supabase
          .from('conversations')
          .update({
            openai_response_id: latestResponseId,
            updated_at: new Date().toISOString(),
          })
          .eq('id', convId),
      ])
    }

    return NextResponse.json({ message: text, quote: lastQuote, conversationId: convId })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

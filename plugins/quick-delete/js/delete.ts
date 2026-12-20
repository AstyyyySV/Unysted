import { ToastActionCreators } from '@valenced/discord/actions'
import { Dispatcher } from '@valenced/discord/common/flux'
import { Stores } from '@valenced/discord/flux'
import { lookupModule } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'

const S = Stores as any
const D = Dispatcher as any

// Messages that were still sending when deleted: nonce -> channel
const pending = new Map<string, string>()

let http: any
const rest = () => {
	if (!http) [http] = lookupModule(withProps<any>('HTTP', 'getAPIBaseURL'))
	return http?.HTTP
}

function toast(text: string) {
	try {
		ToastActionCreators.open(`quick-delete-${Date.now()}`, { text } as any)
	} catch {}
}

function lastOwn(channelId: string) {
	const me = S.UserStore?.getCurrentUser?.()?.id
	const col = S.MessageStore?.getMessages?.(channelId)
	const list: any[] = col?.toArray?.() ?? col?._array ?? []
	for (let i = list.length - 1; i >= 0; i--) {
		const m = list[i]
		// 0 = normal message, 19 = reply
		if (m?.author?.id === me && (m.type === 0 || m.type === 19)) return m
	}
}

function hide(id: string, channelId: string) {
	D.dispatch({ type: 'MESSAGE_DELETE', id, channelId })
}

function destroy(id: string, channelId: string) {
	const h = rest()
	const del = h?.del ?? h?.delete
	if (!del) return toast('Could not delete, Discord API not found')
	Promise.resolve(
		del.call(h, { url: `/channels/${channelId}/messages/${id}` }),
	).catch((e: any) =>
		toast(e?.body?.message ?? e?.message ?? 'Could not delete the message'),
	)
}

export function deleteLast() {
	const channelId = S.SelectedChannelStore?.getChannelId?.()
	const m = channelId && lastOwn(channelId)
	if (!m) return toast('No message of yours to delete here')

	const ch = m.channel_id ?? m.channelId ?? channelId
	hide(m.id, ch)

	if (m.state === 'SEND_FAILED') return
	if (m.state === 'SENDING') {
		// No real id yet: delete it the moment Discord confirms it.
		const nonce = m.nonce ?? m.id
		pending.set(nonce, ch)
		setTimeout(() => pending.delete(nonce), 5 * 60_000)
		return
	}
	destroy(m.id, ch)
}

function onCreate(e: any) {
	if (e?.optimistic) return
	const nonce = e?.message?.nonce
	const ch = nonce && pending.get(nonce)
	if (!ch) return
	pending.delete(nonce)
	const id = e.message.id
	setTimeout(() => {
		hide(id, ch)
		destroy(id, ch)
	}, 0)
}

export function watchSent() {
	D.subscribe('MESSAGE_CREATE', onCreate)
	return () => {
		D.unsubscribe('MESSAGE_CREATE', onCreate)
		pending.clear()
	}
}

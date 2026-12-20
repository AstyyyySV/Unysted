import { ToastActionCreators } from '@valenced/discord/actions'
import { Dispatcher } from '@valenced/discord/common/flux'
import { Stores } from '@valenced/discord/flux'
import { instead } from '@valenced/patcher'

const S = Stores as any
const D = Dispatcher as any

interface Fake {
	channelId: string
	guildId: string | null
}

let fake: Fake | null = null
let ours = false
let unpatch: (() => void) | undefined
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

export const current = () => fake
export const subscribe = (fn: () => void) => {
	listeners.add(fn)
	return () => {
		listeners.delete(fn)
	}
}
const emit = () => {
	for (const fn of listeners) fn()
}

function toast(text: string) {
	try {
		ToastActionCreators.open(`fake-call-${Date.now()}`, { text } as any)
	} catch {}
}

const socket = () => S.GatewayConnectionStore?.getSocket?.()

// Discord's own voice state updates go through the same socket method.
// While a fake call is on, we swallow its "leave" updates and drop the
// fake as soon as the client really joins somewhere.
function patch() {
	if (unpatch) return true
	const s = socket()
	const proto = s && Object.getPrototypeOf(s)
	if (!proto || typeof proto.voiceStateUpdate !== 'function') return false
	unpatch = instead(proto, 'voiceStateUpdate', (args: any[], real: any) => {
		if (ours || !fake) return real(...args)
		if (!args[0]?.channelId) return
		fake = null
		emit()
		return real(...args)
	})
	return true
}

function send(channelId: string | null, guildId: string | null) {
	const s = socket()
	if (!s || typeof s.voiceStateUpdate !== 'function') return false
	ours = true
	try {
		s.voiceStateUpdate({
			guildId,
			channelId,
			selfMute: false,
			selfDeaf: false,
			selfVideo: false,
		})
	} finally {
		ours = false
	}
	return true
}

function inRealCall() {
	try {
		const me = S.UserStore?.getCurrentUser?.()?.id
		const server = me && S.VoiceStateStore?.getVoiceStateForUser?.(me)?.channelId
		return !!(
			S.SelectedVoiceChannelStore?.getVoiceChannelId?.() ||
			S.RTCConnectionStore?.getChannelId?.() ||
			(S.RTCConnectionStore?.getState?.() &&
				S.RTCConnectionStore.getState() !== 'DISCONNECTED') ||
			(server && server !== fake?.channelId)
		)
	} catch {
		return true
	}
}

export function join(channel: any) {
	try {
		doJoin(channel)
	} catch {
		toast('Fake call failed')
	}
}

function doJoin(channel: any) {
	if (inRealCall()) return toast('Leave your real call first')
	if (!patch()) return toast('Could not reach Discord')
	const next = {
		channelId: channel.id as string,
		guildId: (channel.guild_id ?? channel.guildId ?? null) as string | null,
	}
	if (fake && fake.channelId !== next.channelId) send(null, fake.guildId)
	fake = next
	if (!send(next.channelId, next.guildId)) {
		fake = null
		toast('Could not reach Discord')
	}
	emit()
}

export function leave() {
	const f = fake
	if (!f) return
	fake = null
	send(null, f.guildId)
	emit()
}

function reassert() {
	clearTimeout(timer)
	timer = setTimeout(() => {
		if (fake) send(fake.channelId, fake.guildId)
	}, 1500)
}

export function start() {
	patch()
	D.subscribe('CONNECTION_OPEN', reassert)
	D.subscribe('CONNECTION_RESUMED', reassert)
	return () => {
		D.unsubscribe('CONNECTION_OPEN', reassert)
		D.unsubscribe('CONNECTION_RESUMED', reassert)
		clearTimeout(timer)
		leave()
		unpatch?.()
		unpatch = undefined
	}
}

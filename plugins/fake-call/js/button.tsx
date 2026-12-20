import { useSyncExternalStore } from 'react'
import { Pressable, Text } from 'react-native'
import { current, join, leave, subscribe } from './fake'

export function FakeJoin({ channel }: { channel: any }) {
	const on = useSyncExternalStore(
		subscribe,
		() => current()?.channelId === channel.id,
	)
	return (
		<Pressable
			hitSlop={10}
			accessibilityRole="button"
			accessibilityLabel={on ? 'Leave fake call' : 'Fake join call'}
			onPress={() => (on ? leave() : join(channel))}
			style={{ marginLeft: 8, opacity: on ? 1 : 0.6 }}
		>
			<Text style={{ fontSize: 16 }}>{on ? '✅' : '📞'}</Text>
		</Pressable>
	)
}

import { ToastActionCreators } from '@valenced/discord/actions'
import { Design } from '@valenced/discord/design'
import { ScrollView, View } from 'react-native'
import { useState } from 'react'
import type { PluginApi } from '@valenced/plugins/types'

export interface Options {
	title: string
	message: string
}

const defaults: Options = {
	title: 'New message',
	message: 'This is only a local preview — nothing was sent.',
}

function preview(title: string, message: string) {
	try {
		ToastActionCreators.open(`local-prank-${Date.now()}`, {
			text: `${title}: ${message}`,
		} as any)
	} catch {}
}

function Settings({ api }: { api: PluginApi<{ jsonStorage: Options }> }) {
	const { Button, TableRowGroup, TextInput } = Design as any
	const { jsonStorage } = api
	const stored = jsonStorage.use()
	const [title, setTitle] = useState<string | null>(null)
	const [message, setMessage] = useState<string | null>(null)
	if (!stored) return null

	const currentTitle = title ?? stored.title
	const currentMessage = message ?? stored.message

	return (
		<ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64, gap: 16 }}>
			<TableRowGroup title="Local fake DM preview">
				<View style={{ padding: 12, gap: 12 }}>
					<TextInput
						value={currentTitle}
						placeholder="Sender label"
						onChange={(v: string) => {
							setTitle(v)
							jsonStorage.set({ title: v })
						}}
					/>
					<TextInput
						value={currentMessage}
						placeholder="Preview message"
						onChange={(v: string) => {
							setMessage(v)
							jsonStorage.set({ message: v })
						}}
					/>
					<Button
						text="Show local preview"
						onPress={() => preview(currentTitle, currentMessage)}
					/>
				</View>
			</TableRowGroup>
		</ScrollView>
	)
}

export default plugin<{ jsonStorage: Options }>({
	jsonStorage: { default: defaults },
	SettingsComponent: Settings,
	start() {},
})

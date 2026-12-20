import { ToastActionCreators } from '@valenced/discord/actions'
import { Design } from '@valenced/discord/design'
import type { PluginApi } from '@valenced/plugins/types'
import { ScrollView, View } from 'react-native'

export interface Options { title: string; body: string }
const defaults: Options = { title: 'Preview notification', body: 'This notification exists only on this device.' }

function Settings({ api }: { api: PluginApi<{ jsonStorage: Options }> }) {
	const { Button, TableRowGroup, TextInput } = Design as any
	const { jsonStorage } = api
	const s = jsonStorage.use()
	if (!s) return null
	return (
		<ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
			<TableRowGroup title="Local notification preview">
				<View style={{ padding: 12, gap: 12 }}>
					<TextInput value={s.title} onChange={(v: string) => jsonStorage.set({ title: v })} placeholder="Title" />
					<TextInput value={s.body} onChange={(v: string) => jsonStorage.set({ body: v })} placeholder="Body" />
					<Button text="Show preview" onPress={() => ToastActionCreators.open(`notification-preview-${Date.now()}`, { text: `${s.title}: ${s.body}` } as any)} />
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

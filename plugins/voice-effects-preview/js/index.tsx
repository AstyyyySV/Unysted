import { ToastActionCreators } from '@valenced/discord/actions'
import { Design } from '@valenced/discord/design'
import type { PluginApi } from '@valenced/plugins/types'
import { ScrollView } from 'react-native'

export interface Options { effect: string }
const defaults: Options = { effect: 'Robot' }
const effects = ['Robot', 'Echo', 'Chipmunk', 'Radio']

function Settings({ api }: { api: PluginApi<{ jsonStorage: Options }> }) {
	const { TableRow, TableRowGroup } = Design as any
	const { jsonStorage } = api
	const s = jsonStorage.use()
	if (!s) return null
	return (
		<ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 64 }}>
			<TableRowGroup title="Local preview only">
				{effects.map(effect => (
					<TableRow
						key={effect}
						label={effect}
						disabled={false}
						onPress={() => {
							jsonStorage.set({ effect })
							ToastActionCreators.open(`voice-preview-${Date.now()}`, {
								text: `${effect} preview selected. Microphone unchanged.`,
							} as any)
						}}
					/>
				))}
			</TableRowGroup>
		</ScrollView>
	)
}

export default plugin<{ jsonStorage: Options }>({
	jsonStorage: { default: defaults },
	SettingsComponent: Settings,
	start() {},
})

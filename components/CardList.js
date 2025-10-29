import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
	SafeAreaView,
	View,
	FlatList,
	StyleSheet,
	TextInput,
	KeyboardAvoidingView,
	Platform,
	Modal,
	Text,
	Image,
	Button,
	Animated,
	TouchableOpacity,
	Linking,
	Alert,
} from 'react-native';
import CardItem from './CardItem';
// import du JSON local
import cards from '../data/cards.json';

// export nommé
export function CardList() {
	const [query, setQuery] = useState('');
	const [selected, setSelected] = useState(null);
	const scale = useRef(new Animated.Value(0.85)).current;
	const opacity = useRef(new Animated.Value(0)).current;

		const openUrl = async (url) => {
			if (!url) {
				Alert.alert('No URL', 'This card does not contain a URL to open.');
				return;
			}
			try {
				let tryUrl = url;
				// ensure scheme
				if (!/^https?:\/\//i.test(tryUrl)) {
					tryUrl = 'https://' + tryUrl;
				}
				const supported = await Linking.canOpenURL(tryUrl);
				if (supported) {
					await Linking.openURL(tryUrl);
				} else {
					Alert.alert('Cannot open link', tryUrl);
				}
			} catch (e) {
				Alert.alert('Error', 'Unable to open the link.');
			}
		};

	const filteredCards = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return cards;
		return cards.filter((c) => (c.title || '').toLowerCase().includes(q));
	}, [query]);

	const renderItem = ({ item }) => (
		<CardItem
			title={item.title}
			description={item.description}
			image={item.image}
				onPress={() => setSelected(item)}
		/>
	);

		useEffect(() => {
			if (selected) {
				scale.setValue(0.85);
				opacity.setValue(0);
				Animated.parallel([
					Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
					Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
				]).start();
			}
		}, [selected]);

		return (
			<SafeAreaView style={styles.safe}>
				<KeyboardAvoidingView
					style={styles.container}
					behavior={Platform.OS === 'ios' ? 'padding' : undefined}
				>
					<View style={styles.header}>
						<TextInput
							value={query}
							onChangeText={setQuery}
							placeholder="Search by title..."
							style={styles.search}
							autoCapitalize="none"
							autoCorrect={false}
							clearButtonMode="while-editing"
						/>
					</View>

							<FlatList
								data={filteredCards}
								keyExtractor={(item) => item.id}
								renderItem={renderItem}
								contentContainerStyle={styles.listContent}
								showsVerticalScrollIndicator={false}
							/>

							<Modal visible={!!selected} transparent={true} onRequestClose={() => setSelected(null)}>
								<View style={styles.zoomWrapper} pointerEvents={selected ? 'auto' : 'none'}>
									{selected && (
										<Animated.View style={[styles.zoomCard, { transform: [{ scale }], opacity }]}> 
											<Image source={{ uri: selected.image }} style={styles.modalImage} />
											<Text style={styles.modalTitle}>{selected.title}</Text>
											<Text style={styles.modalDesc}>{selected.description}</Text>

																			<View style={styles.qrContainer}>
								
																				<TouchableOpacity
																					activeOpacity={0.85}
																					onPress={() => openUrl(selected.url)}
																					style={styles.qrTouchable}
																				>
																					<Image
																						source={{ uri: `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(selected.url || (selected.title + ' - ' + selected.id))}` }}
																						style={styles.qrImage}
																					/>
																					<View style={styles.qrBadge} pointerEvents="none">
																						<Text style={styles.qrBadgeText}>🔗</Text>
																					</View>
																				</TouchableOpacity>
																				<Text style={styles.qrHint} pointerEvents="none">Tap QR to open</Text>
																			</View>

											<View style={styles.modalButtons}>
												<Button
													title="Close"
													onPress={() => {
														Animated.parallel([
															Animated.timing(scale, { toValue: 0.85, duration: 180, useNativeDriver: true }),
															Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver: true }),
														]).start(() => setSelected(null));
													}}
												/>
											</View>
										</Animated.View>
									)}
								</View>
							</Modal>
				</KeyboardAvoidingView>
			</SafeAreaView>
		);
}
const styles = StyleSheet.create({
	safe: { flex: 1, backgroundColor: '#f6f7fb' },
	container: { flex: 1 },
	header: {
		paddingHorizontal: 16,
		paddingTop: 8,
		paddingBottom: 6,
		backgroundColor: 'transparent',
	},
	search: {
		height: 44,
		backgroundColor: '#fff',
		borderRadius: 10,
		paddingHorizontal: 12,
		shadowColor: '#000',
		shadowOpacity: 0.05,
		shadowRadius: 6,
		elevation: 2,
	},
	listContent: { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 },
	zoomWrapper: { flex: 1, backgroundColor: '#f6f7fb', justifyContent: 'center', alignItems: 'center' },
	zoomCard: {
		width: '92%',
		maxWidth: 520,
		alignSelf: 'center',
		backgroundColor: '#fff',
		borderRadius: 12,
		padding: 16,
		elevation: 4,
		shadowColor: '#000',
		shadowOpacity: 0.06,
		shadowRadius: 8,
		shadowOffset: { width: 0, height: 3 },
		marginHorizontal: 8,
	},
	modalImage: { width: '100%', height: 200, borderRadius: 8, marginBottom: 12 },
	modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8, textAlign: 'left' },
	modalDesc: { color: '#444', marginBottom: 12 },
	qrContainer: { alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
	qrTouchable: { width: 180, height: 180, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
	qrImage: { width: '100%', height: '100%' },
	qrBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.06)', padding: 6, borderRadius: 12 },
	qrBadgeText: { fontSize: 14 },
	qrHint: { fontSize: 12, color: '#666', marginTop: 8 },
	modalButtons: { marginTop: 4 },
});
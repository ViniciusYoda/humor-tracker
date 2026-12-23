import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import AntDesign from '@expo/vector-icons/AntDesign';

import { TNavigationScreenProps, TRouteProps } from '../Routes';
import { BaseInput } from '../shared/components/BaseInput';
import { ListItem } from '../shared/components/ListItem';
import { Header } from '../shared/components/Header';
import { Footer } from '../shared/components/Footer';
import { theme } from '../shared/themes/Theme';
import { getHumorItems } from '../shared/storage/HumorItems';
import type { HumorItem } from '../shared/storage/HumorItems';

export const HomePage = () => {
  const navigation = useNavigation<TNavigationScreenProps>();
  const { params } = useRoute<TRouteProps<'home'>>();


  const [list, setList] = useState<HumorItem[]>([]);
  const [name, setName] = useState('');


  useEffect(() => {
    if (params?.newName !== undefined) {
      setName(params.newName);
    }
  }, [params?.newName]);

  useEffect(() => {
    const newItem = params?.newItem;
    if (!newItem) return;

    setList(oldList => {
      const index = oldList.findIndex(item => item.id === newItem.id);
      if (index < 0) return [...oldList, newItem];

      return oldList.map(item => item.id === newItem.id ? newItem : item);
    });
  }, [params?.newItem]);

  useEffect(() => {
    const idDeleted = params?.idDeleted;
    if (!idDeleted) return;

    setList(oldList => oldList.filter(item => item.id !== idDeleted));
  }, [params?.idDeleted]);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem('user-name')
      .then(value => {
        if (active) setName(value ?? '');
      })
      .catch(error => {
        console.error('Failed to load the saved user name.', error);
        if (active) Alert.alert('Erro', 'Não foi possível carregar seu nome salvo.');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    getHumorItems()
      .then(items => {
        if (active) setList(items);
      })
      .catch(error => {
        console.error('Failed to load saved humor records.', error);
        if (active) Alert.alert('Erro', 'Não foi possível carregar seus registros de humor.');
      });

    return () => {
      active = false;
    };
  }, []);


  return (
    <>
      <Header name={name} />

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ListItem
            rate={item.rate}
            datetime={item.datetime}
            description={item.description}
            onPress={() => navigation.navigate('detail', { id: item.id })}
          />
        )}
        ListEmptyComponent={(
          <View style={styles.emptyContentContainer}>
            <Text style={styles.emptyContentText}>
              Você ainda não{'\n'}
              registrou seu humor!
            </Text>
          </View>
        )}
      />

      <Footer>
        <View style={styles.footerContainer}>
          <Text style={styles.footerTitle}>
            {name ? 'Como está seu humor hoje?' : 'Qual é o seu nome?'}
          </Text>

          {!name && (
            <BaseInput label='Nome' asButton onPress={() => navigation.navigate('setUserName')}>
              <TextInput
                editable={false}
                pointerEvents='none'
                style={styles.footerInput}
                placeholder='Escreva seu nome aqui...'
                placeholderTextColor={theme.colors.textPlaceholder}
              />
            </BaseInput>
          )}

          {name && (
            <View style={styles.footerStarContainer}>
              {Array.from({ length: 5 }, (_, index) => {
                const rate = index + 1;
                return (
                  <TouchableOpacity
                    key={rate}
                    accessibilityRole="button"
                    accessibilityLabel={`Registrar humor com ${rate} ${rate === 1 ? 'estrela' : 'estrelas'}`}
                    onPress={() => navigation.navigate('detail', { rate })}
                  >
                    <AntDesign name="star" size={36} color={theme.colors.textPlaceholder} />
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </Footer>
    </>
  );
}

const styles = StyleSheet.create({
  footerContainer: {
    gap: 8
  },
  footerTitle: {
    textAlign: 'center',
    color: theme.colors.text,
    fontSize: theme.fonts.sizes.body,
    fontFamily: theme.fonts.family.regular,
  },
  footerInput: {
    padding: 12,
    color: theme.colors.text,
    fontSize: theme.fonts.sizes.body,
    fontFamily: theme.fonts.family.regular,
  },

  footerStarContainer: {
    gap: 8,
    paddingVertical: 8,
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 16,
    justifyContent: 'center',
  },

  emptyContentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContentText: {
    textAlign: 'center',
    color: theme.colors.textPlaceholder,
    fontSize: theme.fonts.sizes.subtitle,
    fontFamily: theme.fonts.family.italic,
  },

  listContent: {
    gap: 8,
    flexGrow: 1,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
});
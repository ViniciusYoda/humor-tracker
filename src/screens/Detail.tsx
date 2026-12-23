import { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AntDesign from '@expo/vector-icons/AntDesign';
import { v4 as uuid } from 'uuid';
import { format } from 'date-fns';

import { TNavigationScreenProps, TRouteProps } from '../Routes';
import { BaseInput } from '../shared/components/BaseInput';
import { Button } from '../shared/components/Button';
import { theme } from '../shared/themes/Theme';
import { getHumorItems, saveHumorItems } from '../shared/storage/HumorItems';


export const DetailPage = () => {
  const navigation = useNavigation<TNavigationScreenProps>();
  const { params } = useRoute<TRouteProps<'detail'>>();
  const insets = useSafeAreaInsets();


  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [datetime, setDatetime] = useState(new Date());
  const [description, setDescription] = useState('');
  const [rate, setRate] = useState(params.rate || 1);
  const [isLoadingItem, setIsLoadingItem] = useState(Boolean(params.id));


  useEffect(() => {
    if (!params.id) {
      setIsLoadingItem(false);
      return;
    }

    let active = true;
    setIsLoadingItem(true);

    const loadItem = async () => {
      try {
        const item = (await getHumorItems()).find(item => item.id === params.id);
        if (!active) return;

        if (!item) {
          Alert.alert('Registro não encontrado', 'Você ainda pode salvar os dados como um novo registro.');
          return;
        }

        setRate(item.rate);
        setDescription(item.description);
        setDatetime(new Date(item.datetime));
      } catch (error) {
        console.error('Failed to load the humor record.', error);
        if (active) Alert.alert('Erro', 'Não foi possível carregar este registro.');
      } finally {
        if (active) setIsLoadingItem(false);
      }
    };

    void loadItem();

    return () => {
      active = false;
    };
  }, [params.id]);


  const handleSave = async () => {
    const newItemOrUpdated = {
      rate,
      description,
      id: params.id || uuid(),
      datetime: datetime.getTime(),
    };

    try {
      const items = await getHumorItems();

      if (params.id) {
        const index = items.findIndex(item => item.id === params.id);
        if (index < 0) {
          items.unshift(newItemOrUpdated);
        } else {
          items[index] = newItemOrUpdated;
        }
      } else {
        items.unshift(newItemOrUpdated);
      }

      await saveHumorItems(items);

      navigation.popTo('home', { newItem: newItemOrUpdated });
    } catch (error) {
      console.error('Failed to save the humor record.', error);
      Alert.alert('Erro', 'Não foi possível salvar seu registro. Tente novamente.');
    }
  }

  const deleteItem = async (id: string) => {
    try {
      const items = await getHumorItems();
      const updatedItems = items.filter(item => item.id !== id);

      if (updatedItems.length === items.length) {
        Alert.alert('Registro não encontrado', 'Nenhum registro foi excluído.');
        return;
      }

      await saveHumorItems(updatedItems);
      navigation.popTo('home', { idDeleted: id });
    } catch (error) {
      console.error('Failed to delete the humor record.', error);
      Alert.alert('Erro', 'Não foi possível excluir o registro. Tente novamente.');
    }
  }

  const handleDelete = () => {
    const id = params.id;
    if (!id) return;

    Alert.alert(
      'Excluir registro?',
      'Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => { void deleteItem(id); } },
      ],
    );
  }


  return (
    <View style={{ ...styles.footerContainer, paddingBottom: insets.bottom }}>
      <Text style={styles.footerTitle}>
        Como está seu humor hoje?
      </Text>

      <View style={styles.footerStarContainer}>
        {Array.from({ length: 5 }, (_, index) => {
          const value = index + 1;
          return (
            <TouchableOpacity
              key={value}
              accessibilityRole="button"
              accessibilityLabel={`Avaliar humor com ${value} ${value === 1 ? 'estrela' : 'estrelas'}`}
              onPress={() => setRate(value)}
            >
              <AntDesign
                size={36}
                name="star"
                color={rate >= value ? theme.colors.highlight : theme.colors.textPlaceholder}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      <BaseInput label='Data e hora' asButton onPress={() => setShowDateTimePicker(true)}>
        <TextInput
          editable={false}
          pointerEvents='none'
          style={styles.footerInput}
          placeholder='Selecione uma data e hora...'
          value={format(datetime, "dd/MM/yyyy 'às' HH:mm")}
          placeholderTextColor={theme.colors.textPlaceholder}
        />
      </BaseInput>
      <DateTimePickerModal
        date={datetime}
        mode="datetime"
        isVisible={showDateTimePicker}
        onCancel={() => setShowDateTimePicker(false)}
        onConfirm={(date) => { setShowDateTimePicker(false); setDatetime(date) }}
      />

      <BaseInput label='Descreva mais sobre esse humor'>
        <TextInput
          multiline
          numberOfLines={16}
          value={description}
          onChangeText={setDescription}
          placeholder='Escreva uma nota...'
          placeholderTextColor={theme.colors.textPlaceholder}
          style={{ ...styles.footerInput, ...styles.footerInputArea }}
        />
      </BaseInput>

      <View style={{ flex: 1 }} />

      <View style={styles.actionsContainer}>
        {params.id && (
          <Button
            variant='outlined'
            color={theme.colors.error}
            accessibilityLabel="Excluir registro"
            disabled={isLoadingItem}
            onPress={handleDelete}
          >
            <AntDesign
              size={18}
              name="delete"
              color={theme.colors.error}
            />
          </Button>
        )}
        <Button
          grow
          title='Cancelar'
          variant='outlined'
          onPress={() => navigation.goBack()}
        />
        <Button
          grow
          title='Salvar'
          disabled={isLoadingItem}
          onPress={handleSave}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footerContainer: {
    gap: 8,
    flex: 1,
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
  footerInputArea: {
    textAlignVertical: 'top',
    height: theme.fonts.sizes.body * 16,
  },

  footerStarContainer: {
    gap: 8,
    paddingVertical: 8,
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 16,
    justifyContent: 'center',
  },


  actionsContainer: {
    gap: 8,
    alignItems: 'center',
    flexDirection: 'row',
  }
});
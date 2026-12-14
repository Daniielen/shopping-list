import { useState, useEffect } from 'react';
import { View, Image, FlatList, Alert } from 'react-native';

import { styles } from './styles';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Filter } from '@/components/Filter';
import { FilterStatus } from '@/types/FilterStatus';
import { Item } from "@/components/Item";
import { itemsStorage, ItemStorage } from '@/storage/itemsStorage';



const FILTER_STATUS: FilterStatus[] = [
	FilterStatus.PENDING, FilterStatus.DONE
];

//const ITEMS = Array.from({ length: 100 }).map((value, index) => index.toString())

/*
const ITEMS = [
  {
    id: "1",
    status: FilterStatus.DONE,
    description: "1 pacote de café",
  },
  {
    id: "2",
    status: FilterStatus.PENDING,
    description: "1 kg de carne",
  },
  {
    id: "3",
    status: FilterStatus.PENDING,
    description: "5 caixas de leite",
  }
]
*/

export function Home() {
  const [filter, setFilter] = useState(FilterStatus.PENDING);
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<ItemStorage[]>([]);

  async function handleAdd() {
    if (!description.trim()) {
      return Alert.alert("Adicionar", "Informe a descrição para adicionar.");
    }

    const newItem = {
      id: Math.random().toString(36).substring(2, 9),
      description,
      status: FilterStatus.PENDING,
    };

    await itemsStorage.add(newItem);
    await itemsByStatus();

    Alert.alert("Adicionado", `Adicionado ${description}`);
    setFilter(FilterStatus.PENDING);
    setDescription("");
  }

  async function itemsByStatus() {
    try {
      const response = await itemsStorage.getByStatus(filter);
      setItems(response);
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível filtrar os itens.");
    }
  }

  async function handleRemove(id: string) {
    try {
      await itemsStorage.remove(id);
      await itemsByStatus();
    } catch (error) {
      console.log(error);
      Alert.alert("Remover", "Não foi possível remover.");
    }
  }

  async function handleToggleItemStatus(id: string) {
    try {
      await itemsStorage.toggleStatus(id);
      await itemsByStatus();
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível atualizar o status.");
    }
  }

  useEffect(() => {
    itemsByStatus();
  }, [filter]);

  return (
    <View style={styles.container}>
      <Image 
        source={require("../../assets/icon.png")} 
        style={styles.logo} 
      /> 

      <View style={styles.form}>
        <Input 
          placeholder='O que você precisa' 
          onChangeText={setDescription}
          value={description}
        />

        <Button title="Adicionar" 
	        activeOpacity={0.2} 
	        onPress={handleAdd} 
	      />
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          {FILTER_STATUS.map((status) => (
            <Filter 
              key={status} 
              status={status} 
              isActive={status === filter}
              onPress={() => {
                console.log("Filtro selecionado:", status);
                setFilter(status);
              }}
            />
          ))}
        </View>
        
        <FlatList 
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Item
              data={ item }
              onStatus={() => handleToggleItemStatus(item.id)}
              onRemove={() => handleRemove(item.id)}
              />
          )}

          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.listContent}  
          //ListEmptyComponent={() => <Text style={styles.empty}>Nenhum item registrado.</Text>}

        />

      </View>
          
    </View>

  );
}
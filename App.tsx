
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';

type Category = 'Cours' | 'Transport' | 'Vie';

type Expense = {
  id: number;
  label: string;
  amount: number;
  category: Category;
  validated: boolean;
};

const initialExpenses: Expense[] = [
  { id: 1, label: 'Cahier', amount: 35, category: 'Cours', validated: true },
  { id: 2, label: 'Transport', amount: 20, category: 'Transport', validated: false },
  { id: 3, label: 'Livre', amount: 120, category: 'Cours', validated: true },
  { id: 4, label: 'Café', amount: 15, category: 'Vie', validated: false },
];

export default function App() {
  const budget = 200;

  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Cours');

  const [filter, setFilter] = useState<'Toutes' | 'En attente'>('Toutes');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [nextId, setNextId] = useState(5);

  // Calcul des statistiques générales
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);

  const validated = expenses
    .filter(item => item.validated)
    .reduce((sum, item) => sum + item.amount, 0);

  const pending = total - validated;
  const remaining = budget - total;

  // Filtrage de la liste uniquement
  const displayedExpenses = expenses.filter(item =>
    filter === 'Toutes' || !item.validated
  );

  // Ajouter ou modifier une dépense
  const handleSave = () => {
    const cleanLabel = label.trim();
    const cleanAmount = amount.trim().replace(',', '.');

    if (!cleanLabel) {
      setError('Le libellé est obligatoire.');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(cleanAmount)) {
      setError('Montant invalide. Maximum 2 décimales.');
      return;
    }

    const numericAmount = Number(cleanAmount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Le montant doit être supérieur à 0.');
      return;
    }

    if (editingId !== null) {
      setExpenses(prev =>
        prev.map(item =>
          item.id === editingId
            ? {
                ...item,
                label: cleanLabel,
                amount: numericAmount,
                category,
              }
            : item
        )
      );
    } else {
      setExpenses(prev => [
        ...prev,
        {
          id: nextId,
          label: cleanLabel,
          amount: numericAmount,
          category,
          validated: false,
        },
      ]);

      setNextId(prev => prev + 1);
    }

    setLabel('');
    setAmount('');
    setCategory('Cours');
    setEditingId(null);
    setError('');
  };

  // Préparer le formulaire pour la modification
  const handleEdit = (item: Expense) => {
    setLabel(item.label);
    setAmount(String(item.amount));
    setCategory(item.category);
    setEditingId(item.id);
    setError('');
  };

  // Annuler la modification
  const handleCancel = () => {
    setLabel('');
    setAmount('');
    setCategory('Cours');
    setEditingId(null);
    setError('');
  };

  // Valider ou annuler la validation
  const handleToggle = (id: number) => {
    setExpenses(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, validated: !item.validated }
          : item
      )
    );
  };

  // Supprimer une dépense
  const handleDelete = (id: number) => {
    setExpenses(prev => prev.filter(item => item.id !== id));

    if (editingId === id) {
      handleCancel();
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>CampusBudget</Text>
      <Text style={styles.subtitle}>
        Gestion des dépenses étudiantes
      </Text>

      {/* Budget */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Budget initial</Text>
        <Text style={styles.bigAmount}>{budget} MAD</Text>

        <Text style={styles.info}>
          Total dépensé : {total.toFixed(2)} MAD
        </Text>

        <Text style={styles.info}>
          Budget restant : {remaining.toFixed(2)} MAD
        </Text>

        {remaining < 0 && (
          <Text style={styles.error}>Budget dépassé !</Text>
        )}
      </View>

      {/* Statistiques générales */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Statistiques générales</Text>

        <Text style={styles.info}>
          Nombre de dépenses : {expenses.length}
        </Text>

        <Text style={styles.info}>
          Dépenses validées : {validated.toFixed(2)} MAD
        </Text>

        <Text style={styles.info}>
          En attente : {pending.toFixed(2)} MAD
        </Text>
      </View>

      {/* Formulaire */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          {editingId !== null
            ? 'Modifier une dépense'
            : 'Ajouter une dépense'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Libellé de la dépense"
          value={label}
          onChangeText={setLabel}
        />

        <TextInput
          style={styles.input}
          placeholder="Montant en MAD"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
        />

        <Text style={styles.info}>Catégorie :</Text>

        <View style={styles.categoryRow}>
          {(['Cours', 'Transport', 'Vie'] as Category[]).map(cat => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryButton,
                category === cat && styles.selectedCategory,
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text style={styles.categoryText}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {error !== '' && (
          <Text style={styles.error}>{error}</Text>
        )}

        <TouchableOpacity
          style={styles.mainButton}
          onPress={handleSave}
        >
          <Text style={styles.buttonText}>
            {editingId !== null ? 'Enregistrer' : 'Ajouter'}
          </Text>
        </TouchableOpacity>

        {editingId !== null && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
          >
            <Text style={styles.buttonText}>Annuler</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Liste des dépenses */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Liste des dépenses</Text>

        <View style={styles.categoryRow}>
          {(['Toutes', 'En attente'] as const).map(value => (
            <TouchableOpacity
              key={value}
              style={[
                styles.categoryButton,
                filter === value && styles.selectedCategory,
              ]}
              onPress={() => setFilter(value)}
            >
              <Text style={styles.categoryText}>{value}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {displayedExpenses.length === 0 ? (
          <Text style={styles.info}>
            Aucune dépense à afficher.
          </Text>
        ) : (
          displayedExpenses.map(item => (
            <View key={item.id} style={styles.expenseItem}>
              <Text style={styles.expenseTitle}>{item.label}</Text>

              <Text style={styles.info}>
                {item.amount.toFixed(2)} MAD - {item.category}
              </Text>

              <Text style={styles.info}>
                {item.validated ? 'Validée' : 'En attente'}
              </Text>

              <View style={styles.categoryRow}>
                <TouchableOpacity
                  style={styles.smallButton}
                  onPress={() => handleToggle(item.id)}
                >
                  <Text style={styles.buttonText}>
                    {item.validated ? 'Annuler validation' : 'Valider'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.smallButton}
                  onPress={() => handleEdit(item)}
                >
                  <Text style={styles.buttonText}>Modifier</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(item.id)}
                >
                  <Text style={styles.buttonText}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 5,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  bigAmount: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2563EB',
    marginBottom: 10,
  },
  info: {
    fontSize: 14,
    color: '#475569',
    marginTop: 5,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 15,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
    marginBottom: 10,
  },
  categoryButton: {
    backgroundColor: '#E2E8F0',
    padding: 10,
    borderRadius: 8,
  },
  selectedCategory: {
    backgroundColor: '#BFDBFE',
    borderWidth: 1,
    borderColor: '#2563EB',
  },
  categoryText: {
    color: '#1E293B',
    fontWeight: '600',
  },
  mainButton: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButton: {
    backgroundColor: '#64748B',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  error: {
    color: '#DC2626',
    marginTop: 8,
    fontWeight: '600',
  },
  expenseItem: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 14,
  },
  expenseTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  smallButton: {
    backgroundColor: '#0F766E',
    padding: 9,
    borderRadius: 7,
  },
  deleteButton: {
    backgroundColor: '#DC2626',
    padding: 9,
    borderRadius: 7,
  },
});

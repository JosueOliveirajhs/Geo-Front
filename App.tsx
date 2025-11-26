import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  ActivityIndicator
} from 'react-native';

// ✅ USE ESTE IP - já testamos e funciona!
const API_BASE_URL = 'https://cuddly-worms-shop.loca.lt';

interface EquipmentReport {
  _id: string;
  title: string;
  description: string;
  location: string;
  laboratory: string;
  reportDateTime: string;
  createdAt: string;
}

export default function App() {
  const [reports, setReports] = useState<EquipmentReport[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [laboratory, setLaboratory] = useState('');
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(true);

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      console.log('🔗 Verificando conexão com:', API_BASE_URL);
      const response = await fetch(API_BASE_URL.replace('/api', ''));
      const data = await response.json();
      console.log('✅ Backend conectado:', data);
      setConnected(true);
      loadReports();
    } catch (error) {
      console.error('❌ Falha na conexão:', error);
      setConnected(false);
    }
  };

  const loadReports = async () => {
    try {
      console.log('📥 Carregando relatórios...');
      const response = await fetch(`${API_BASE_URL}/api/reports`);
      
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      setReports(data);
      console.log(`✅ ${data.length} relatórios carregados`);
    } catch (error) {
      console.error('❌ Erro ao carregar relatórios:', error);
      setConnected(false);
    }
  };

  const saveReport = async () => {
    // Validação
    if (!title.trim()) {
      Alert.alert('Atenção', 'Informe o título do problema');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Atenção', 'Informe a descrição do defeito');
      return;
    }
    if (!location.trim()) {
      Alert.alert('Atenção', 'Informe o local do equipamento');
      return;
    }
    if (!laboratory.trim()) {
      Alert.alert('Atenção', 'Informe o laboratório');
      return;
    }

    setLoading(true);

    try {
      const reportData = {
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        laboratory: laboratory.trim(),
        reportDateTime: new Date().toISOString(),
      };

      console.log('💾 Enviando relatório:', reportData);

      const response = await fetch(`${API_BASE_URL}/api/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reportData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Erro HTTP: ${response.status}`);
      }

      const savedReport = await response.json();
      
      Alert.alert('✅ Sucesso!', 'Relatório salvo com sucesso!');
      
      // Limpar formulário
      setTitle('');
      setDescription('');
      setLocation('');
      setLaboratory('');
      
      // Recarregar lista
      loadReports();
      
    } catch (error) {
      console.error('❌ Erro ao salvar:', error);
      Alert.alert('❌ Erro', `Não foi possível salvar o relatório:\n${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>🔧 Relatório de Equipamentos</Text>
      
      {/* Status da Conexão */}
      <View style={[styles.statusBanner, connected ? styles.connected : styles.disconnected]}>
        <Text style={styles.statusText}>
          {connected ? '✅ Conectado ao servidor' : '❌ Sem conexão'}
        </Text>
        {!connected && (
          <TouchableOpacity onPress={checkConnection}>
            <Text style={styles.retryText}>Tentar reconectar</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {/* Formulário */}
      <View style={styles.form}>
        <Text style={styles.sectionTitle}>Novo Relatório</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Título do problema *"
          placeholderTextColor="#999"
          value={title}
          onChangeText={setTitle}
        />
        
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descrição detalhada do defeito *"
          placeholderTextColor="#999"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Local (sala, prédio, etc.) *"
          placeholderTextColor="#999"
          value={location}
          onChangeText={setLocation}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Laboratório *"
          placeholderTextColor="#999"
          value={laboratory}
          onChangeText={setLaboratory}
        />

        <TouchableOpacity 
          style={[styles.saveButton, (!connected || loading) && styles.buttonDisabled]} 
          onPress={saveReport}
          disabled={!connected || loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.saveButtonText}>
              {connected ? '💾 Salvar Relatório' : '⏸️ Aguardando Conexão'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Lista de Relatórios */}
      <View style={styles.reportsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Relatórios {reports.length > 0 ? `(${reports.length})` : ''}
          </Text>
          <TouchableOpacity style={styles.refreshButton} onPress={loadReports}>
            <Text style={styles.refreshButtonText}>🔄</Text>
          </TouchableOpacity>
        </View>

        {reports.length === 0 ? (
          <Text style={styles.emptyText}>
            {connected ? 'Nenhum relatório cadastrado ainda' : 'Carregando...'}
          </Text>
        ) : (
          reports.map((report) => (
            <View key={report._id} style={styles.reportCard}>
              <Text style={styles.reportTitle}>{report.title}</Text>
              <Text style={styles.reportDetail}>🏢 Laboratório: {report.laboratory}</Text>
              <Text style={styles.reportDetail}>📍 Local: {report.location}</Text>
              <Text style={styles.reportDate}>
                📅 {new Date(report.createdAt).toLocaleString('pt-BR')}
              </Text>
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
    backgroundColor: '#f8f9fa',
    paddingTop: 50,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#1a1a1a',
    paddingHorizontal: 16,
  },
  statusBanner: {
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  connected: {
    backgroundColor: '#e8f5e8',
    borderLeftWidth: 4,
    borderLeftColor: '#4caf50',
  },
  disconnected: {
    backgroundColor: '#ffebee',
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  statusText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  retryText: {
    color: '#1565c0',
    fontWeight: 'bold',
    marginTop: 5,
  },
  form: {
    backgroundColor: 'white',
    padding: 20,
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 14,
    marginBottom: 16,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#34c759',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#c7c7cc',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  reportsSection: {
    paddingHorizontal: 16,
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  refreshButton: {
    padding: 8,
  },
  refreshButtonText: {
    fontSize: 18,
  },
  emptyText: {
    textAlign: 'center',
    color: '#8e8e93',
    fontSize: 16,
    fontStyle: 'italic',
    marginVertical: 20,
  },
  reportCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  reportTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1a1a1a',
  },
  reportDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  reportDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
});
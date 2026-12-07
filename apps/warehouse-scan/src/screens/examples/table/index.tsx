import React from 'react';
import {View} from 'react-native';
import Table from '@knitto/ui/table';
import {styles} from './styles';

const generateData = (rowCount: number) => {
  const headers = ['id', 'name'];
  const data: string[][] = [];
  for (let i = 1; i <= rowCount; i++) {
    data.push([`ID-${i}`, `User Name ${i}`]);
  }
  return {headers, data};
};

const TableScreen = () => {
  const {headers, data} = generateData(1000000);

  return (
    <View style={styles.container}>
      <Table headers={headers} data={data} />
    </View>
  );
};

export default TableScreen;

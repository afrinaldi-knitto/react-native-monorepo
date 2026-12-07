import React, {useState, useMemo, useEffect, useCallback} from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  Dimensions,
  ViewStyle,
  ScrollView,
} from 'react-native';
import {FlashList} from '@shopify/flash-list';
import {
  SelectWithCheckboxProps,
  SelectItem,
  SelectSize,
  SelectRounded,
} from './types.d';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import ChevronIcon from '../icon/chevron';
import CloseIcon from '../icon/close';
import TextInput from '../text-input';
import SearchIcon from '../icon/search';
import Checkbox from '../checkbox';
import Button from '../button';
import Modal from '../modal';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const SIZE_STYLES: Record<
  SelectSize,
  {minHeight: number; paddingHorizontal: number}
> = {
  small: {minHeight: 40, paddingHorizontal: 12},
  medium: {minHeight: 48, paddingHorizontal: 14},
  large: {minHeight: 56, paddingHorizontal: 16},
};

const ROUNDED_STYLES: Record<SelectRounded, ViewStyle> = {
  none: {borderRadius: 0},
  tiny: {borderRadius: 2},
  small: {borderRadius: 4},
  medium: {borderRadius: 8},
  large: {borderRadius: 16},
  full: {borderRadius: 999},
};

const Chip = ({label}: {label: string}) => (
  <View style={styles.chipContainer}>
    <Typography size="reportContent">{label}</Typography>
  </View>
);

const SelectWithCheckbox: React.FC<SelectWithCheckboxProps> = ({
  data,
  value,
  onValueChange,
  placeholder = 'Pilih item',
  modalTitle = 'Pilih Item',
  searchPlaceholder = 'Cari item...',
  size = 'medium',
  rounded = 'medium',
  disabled = false,
  style,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [tempSelectedItems, setTempSelectedItems] = useState<SelectItem[]>([]);

  useEffect(() => {
    if (modalVisible) {
      setTempSelectedItems(value);
    }
  }, [modalVisible, value]);

  const handleOpenModal = () => {
    if (!disabled) {
      setModalVisible(true);
    }
  };

  const handleCloseModal = () => {
    setModalVisible(false);
  };

  const handleDone = () => {
    onValueChange(tempSelectedItems);
    handleCloseModal();
  };

  const renderSelectedItems = () => {
    if (value.length === 0) {
      return (
        <Typography style={styles.placeholderText}>{placeholder}</Typography>
      );
    }

    if (value.length > 2) {
      return <Chip label={`+ ${value.length} Dipilih`} />;
    }

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipArea}>
        {value.map(item => (
          <Chip key={item.value} label={item.label} />
        ))}
      </ScrollView>
    );
  };

  const containerStyle = [
    styles.container,
    SIZE_STYLES[size],
    ROUNDED_STYLES[rounded],
    disabled && styles.disabled,
    style,
  ];

  return (
    <>
      <Pressable onPress={handleOpenModal} style={containerStyle}>
        <View style={styles.selectionContent}>{renderSelectedItems()}</View>
        <ChevronIcon color={colors['black-100']} size={20} />
      </Pressable>

      <SelectModal
        visible={modalVisible}
        onClose={handleCloseModal}
        onDone={handleDone}
        title={modalTitle}
        searchPlaceholder={searchPlaceholder}
        data={data}
        selectedItems={tempSelectedItems}
        setSelectedItems={setTempSelectedItems}
      />
    </>
  );
};

interface SelectModalProps {
  visible: boolean;
  onClose: () => void;
  onDone: () => void;
  title: string;
  searchPlaceholder: string;
  data: SelectItem[];
  selectedItems: SelectItem[];
  setSelectedItems: React.Dispatch<React.SetStateAction<SelectItem[]>>;
}

const SelectModal: React.FC<SelectModalProps> = ({
  visible,
  onClose,
  onDone,
  title,
  searchPlaceholder,
  data,
  selectedItems,
  setSelectedItems,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredData = useMemo(() => {
    if (!searchQuery) {
      return data;
    }
    return data.filter(item =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [data, searchQuery]);

  const handleSelectAll = () => {
    const areAllSelected =
      filteredData.length > 0 &&
      filteredData.every(item =>
        selectedItems.some(sel => sel.value === item.value),
      );

    if (areAllSelected) {
      // Deselect all filtered items
      const filteredValues = new Set(filteredData.map(item => item.value));
      setSelectedItems(prev =>
        prev.filter(item => !filteredValues.has(item.value)),
      );
    } else {
      // Select all filtered items that are not already selected
      const newItems = filteredData.filter(
        item => !selectedItems.some(sel => sel.value === item.value),
      );
      setSelectedItems(prev => [...prev, ...newItems]);
    }
  };

  const handleValueChange = useCallback(
    (item: SelectItem, isChecked: boolean) => {
      if (isChecked) {
        setSelectedItems(prev => [...prev, item]);
      } else {
        setSelectedItems(prev => prev.filter(i => i.value !== item.value));
      }
    },
    [setSelectedItems],
  );

  const renderItem = useCallback(
    ({item}: {item: SelectItem}) => {
      const isSelected = selectedItems.some(i => i.value === item.value);
      return (
        <View style={styles.itemContainer}>
          <Checkbox
            value={isSelected}
            onValueChange={isChecked => handleValueChange(item, isChecked)}
            labelPosition="right">
            {item.label}
          </Checkbox>
        </View>
      );
    },
    [selectedItems, handleValueChange],
  );

  const headerContent = (
    <View style={styles.modalHeader}>
      <Typography size="reportTitle" style={{fontWeight: 'bold'}}>
        {title}
      </Typography>
      <Pressable onPress={onClose}>
        <CloseIcon color={colors['black-100']} size={24} />
      </Pressable>
    </View>
  );

  const footerContent = (
    <View style={styles.modalFooter}>
      <Button variant="outlined" size="small" onPress={handleSelectAll}>
        Pilih Semua
      </Button>
      <Button size="small" onPress={onDone}>
        Selesai
      </Button>
    </View>
  );

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      rounded="none"
      headerContent={headerContent}
      footerContent={footerContent}>
      <View style={styles.modalContent}>
        <TextInput
          size="small"
          variant="filled"
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={{backgroundColor: colors['greyish-semi-white']}}
          RightIcon={<SearchIcon color={colors['black-40']} size={16} />}
          useClearIcon
        />
        <FlashList
          contentContainerStyle={{
            backgroundColor: colors['greyish-bright-white'],
          }}
          data={filteredData}
          renderItem={renderItem}
          keyExtractor={item => item.value.toString()}
          extraData={selectedItems}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors['white-100'],
    borderWidth: 1,
    borderColor: '#D2D5DA',
  },
  selectionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  chipArea: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  disabled: {
    backgroundColor: '#EBEBEB',
    opacity: 0.7,
  },
  placeholderText: {
    color: colors['greyish-down'],
  },
  chipContainer: {
    backgroundColor: '#D9E8F4',
    borderColor: '#005FAF',
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 4,
  },
  chipText: {
    color: '#005FAF',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: screenWidth * 0.8,
    backgroundColor: 'white',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors['greyish-semi-dark'],
  },
  modalContent: {
    padding: 16,
    height: 232,
    gap: 12,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors['greyish-semi-dark'],
  },
  itemContainer: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
});

export default SelectWithCheckbox;

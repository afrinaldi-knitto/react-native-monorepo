import React, {useState, useMemo, useEffect, useCallback} from 'react';
import {View, StyleSheet, Pressable, Dimensions, ViewStyle} from 'react-native';
import {FlashList} from '@shopify/flash-list';
import {SelectProps, SelectItem, SelectSize, SelectRounded} from './types.d';
import Typography from '../typography';
import {colors} from '@knitto/styles';
import ChevronIcon from '../icon/chevron';
import CloseIcon from '../icon/close';
import TextInput from '../text-input';
import SearchIcon from '../icon/search';
import Button from '../button';
import Modal from '../modal';

const {width: screenWidth} = Dimensions.get('window');

const SIZE_STYLES: Record<
  SelectSize,
  {height: number; paddingHorizontal: number}
> = {
  small: {height: 40, paddingHorizontal: 12},
  medium: {height: 48, paddingHorizontal: 14},
  large: {height: 56, paddingHorizontal: 16},
};

const ROUNDED_STYLES: Record<SelectRounded, ViewStyle> = {
  none: {borderRadius: 0},
  tiny: {borderRadius: 2},
  small: {borderRadius: 4},
  medium: {borderRadius: 8},
  large: {borderRadius: 16},
  full: {borderRadius: 999},
};

const Select: React.FC<SelectProps> = ({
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
  const [tempSelectedItem, setTempSelectedItem] = useState<SelectItem | null>(
    null,
  );

  useEffect(() => {
    if (modalVisible) {
      setTempSelectedItem(value);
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
    onValueChange(tempSelectedItem);
    handleCloseModal();
  };

  const displayText = value?.label || placeholder;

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
        <Typography
          size="paragraph"
          style={[styles.text, !value && styles.placeholderText]}
          numberOfLines={1}>
          {displayText}
        </Typography>
        <ChevronIcon color={colors['black-100']} size={20} />
      </Pressable>

      <SelectModal
        visible={modalVisible}
        onClose={handleCloseModal}
        onDone={handleDone}
        title={modalTitle}
        searchPlaceholder={searchPlaceholder}
        data={data}
        selectedItem={tempSelectedItem}
        setSelectedItem={setTempSelectedItem}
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
  selectedItem: SelectItem | null;
  setSelectedItem: React.Dispatch<React.SetStateAction<SelectItem | null>>;
}

const SelectModal: React.FC<SelectModalProps> = ({
  visible,
  onClose,
  onDone,
  title,
  searchPlaceholder,
  data,
  selectedItem,
  setSelectedItem,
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

  const renderItem = useCallback(
    ({item}: {item: SelectItem}) => {
      const isSelected = selectedItem?.value === item.value;
      return (
        <Pressable
          style={[styles.itemContainer, isSelected && styles.itemSelected]}
          onPress={() => setSelectedItem(item)}>
          <Typography>{item.label}</Typography>
        </Pressable>
      );
    },
    [selectedItem, setSelectedItem],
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
          extraData={selectedItem}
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
  disabled: {
    backgroundColor: '#EBEBEB',
    opacity: 0.7,
  },
  text: {
    flex: 1,
    color: colors['black-100'],
  },
  placeholderText: {
    color: colors['greyish-down'],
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
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors['greyish-semi-dark'],
  },
  itemContainer: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  itemSelected: {
    backgroundColor: colors['knitto-blue-60'],
  },
});

export default Select;

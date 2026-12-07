import React, {useState} from 'react';
import {ScrollView, View, Text, Image} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import Modal from '@knitto/ui/modal';
import Spacer from '@knitto/ui/spacer';
import CollapseView from '@knitto/ui/collapse-view';
import Button from '@knitto/ui/button';
import CodeIcon from '@knitto/ui/icon/code';
import {colors} from '@knitto/styles';
import {styles} from './styles';

const codeSnippets = {
  success: `
// Define header, content, and footer components
const successHeader = (
  <View style={styles.header}>
    <Image 
      source={require('../../assets/icon/ic-check.png')}
      style={styles.iconImage} 
    />
    <Typography size="strong" style={styles.title}>Berhasil</Typography>
  </View>
);
const successContent = <Typography>Deskripsi berhasil disini.</Typography>;
const successFooter = (
  <View style={styles.footer}>
    <View style={styles.divider} />
    <View style={styles.footerActions}>
      <Button size="small" onPress={() => setVisible(false)}>OK</Button>
    </View>
  </View>
);

// ...
<Modal
  visible={isVisible}
  onClose={() => setVisible(false)}
  headerContent={successHeader}
  footerContent={successFooter}>
  {successContent}
</Modal>
  `,
  warning: `
// ... similar header, content, footer setup
const warningHeader = (
  <View style={styles.header}>
    <Image 
      source={require('../../assets/icon/ic-info.png')}
      style={styles.iconImage} 
    />
    <Typography size="strong" style={styles.title}>Konfirmasi</Typography>
  </View>
);
const warningContent = <Typography>Deskripsi berhasil disini.</Typography>;
const warningFooter = (
  <View style={styles.footer}>
    <View style={styles.divider} />
    <View style={[styles.footerActions, { justifyContent: 'flex-end', gap: 8 }]}>
      <Button variant="outlined" size="small" onPress={() => setVisible(false)}>
        Tidak
      </Button>
      <Button size="small" onPress={() => setVisible(false)}>
        OK
      </Button>
    </View>
  </View>
);

<Modal
  visible={isWarningVisible}
  onClose={() => setWarningVisible(false)}
  headerContent={warningHeader}
  footerContent={warningFooter}>
  {warningContent}
</Modal>
  `,
  error: `
// ... similar header, content, footer setup
const errorHeader = (
  <View style={styles.header}>
    <Image 
      source={require('../../assets/icon/ic-close.png')}
      style={styles.iconImage} 
    />
    <Typography size="strong" style={styles.title}>
      Gagal Menyelesaikan Proses
    </Typography>
  </View>
);
const errorContent = <Typography>Terdapat order yang belum selesai dimuat.</Typography>;

<Modal
  visible={isErrorVisible}
  onClose={() => setErrorVisible(false)}
  headerContent={errorHeader}
  footerContent={errorFooter}>
  {errorContent}
</Modal>
  `,
};

interface ModalExampleGroupProps {
  title: string;
  codeSnippet: string;
  onShowModal: () => void;
}

const ModalExampleGroup: React.FC<ModalExampleGroupProps> = ({
  title,
  codeSnippet,
  onShowModal,
}) => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={styles.mainContentContainer}>
      <Button onPress={onShowModal} styleButton={{width: '100%'}} size="large">
        {`Show ${title} Modal`}
      </Button>
      <Spacer height={16} />
      <Button
        size="small"
        styleButton={{width: '100%'}}
        LeftIcon={<CodeIcon color={colors['white-100']} size={16} />}
        onPress={() => setIsCodeVisible(prev => !prev)}>
        Show Code
      </Button>
    </View>
  );

  const collapseContent = (
    <View style={styles.codeContainer}>
      <GestureScrollView horizontal showsHorizontalScrollIndicator>
        <Text style={styles.codeText}>{codeSnippet.trim()}</Text>
      </GestureScrollView>
    </View>
  );

  return (
    <CollapseView
      isCollapse={!isCodeVisible}
      onCollapseChange={collapsed => setIsCodeVisible(!collapsed)}
      collapseContent={collapseContent}
      mode="down">
      {content}
    </CollapseView>
  );
};

const ModalScreen = () => {
  const [isSuccessVisible, setSuccessVisible] = useState(false);
  const [isWarningVisible, setWarningVisible] = useState(false);
  const [isErrorVisible, setErrorVisible] = useState(false);

  const successHeader = (
    <View style={styles.header}>
      <Image
        source={require('@/assets/icon/ic-check.png')}
        style={styles.iconImage}
      />
      <Typography size="strong" style={styles.title}>
        Berhasil
      </Typography>
    </View>
  );
  const successContent = (
    <Typography style={styles.description}>Deskripsi disini</Typography>
  );
  const successFooter = (
    <View style={styles.footer}>
      <View style={styles.divider} />
      <View style={styles.footerActions}>
        <Button size="small" onPress={() => setSuccessVisible(false)}>
          OK
        </Button>
      </View>
    </View>
  );

  const warningHeader = (
    <View style={styles.header}>
      <Image
        source={require('@/assets/icon/ic-info.png')}
        style={styles.iconImage}
      />
      <Typography size="strong" style={styles.title}>
        Konfirmasi
      </Typography>
    </View>
  );
  const warningContent = (
    <Typography style={styles.description}>Deskripsi disini</Typography>
  );
  const warningFooter = (
    <View style={styles.footer}>
      <View style={styles.divider} />
      <View style={[styles.footerActions, {gap: 8}]}>
        <Button
          variant="outlined"
          size="small"
          onPress={() => setWarningVisible(false)}>
          Tidak
        </Button>
        <Button size="small" onPress={() => setWarningVisible(false)}>
          OK
        </Button>
      </View>
    </View>
  );

  const errorHeader = (
    <View style={styles.header}>
      <Image
        source={require('@/assets/icon/ic-close.png')}
        style={styles.iconImage}
      />
      <Typography size="strong" style={styles.title}>
        Gagal
      </Typography>
    </View>
  );
  const errorContent = (
    <Typography style={styles.description}>Deskripsi disini</Typography>
  );
  const errorFooter = (
    <View style={styles.footer}>
      <View style={styles.divider} />
      <View style={styles.footerActions}>
        <Button size="small" onPress={() => setErrorVisible(false)}>
          Mengerti
        </Button>
      </View>
    </View>
  );

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}>
        <ModalExampleGroup
          title="Success"
          onShowModal={() => setSuccessVisible(true)}
          codeSnippet={codeSnippets.success}
        />
        <Spacer height={16} />
        <ModalExampleGroup
          title="Warning"
          onShowModal={() => setWarningVisible(true)}
          codeSnippet={codeSnippets.warning}
        />
        <Spacer height={16} />
        <ModalExampleGroup
          title="Error"
          onShowModal={() => setErrorVisible(true)}
          codeSnippet={codeSnippets.error}
        />
      </ScrollView>

      <Modal
        visible={isSuccessVisible}
        onClose={() => setSuccessVisible(false)}
        headerContent={successHeader}
        footerContent={successFooter}>
        {successContent}
      </Modal>
      <Modal
        visible={isWarningVisible}
        onClose={() => setWarningVisible(false)}
        headerContent={warningHeader}
        footerContent={warningFooter}>
        {warningContent}
      </Modal>
      <Modal
        dismissOnBackdropPress
        visible={isErrorVisible}
        onClose={() => setErrorVisible(false)}
        headerContent={errorHeader}
        footerContent={errorFooter}>
        {errorContent}
      </Modal>
    </>
  );
};

export default ModalScreen;

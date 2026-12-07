import React, {useState} from 'react';
import {ScrollView, View, Text} from 'react-native';
import {ScrollView as GestureScrollView} from 'react-native-gesture-handler';
import Typography from '@knitto/ui/typography';
import Button from '@knitto/ui/button';
import CollapseView from '@knitto/ui/collapse-view';
import Spacer from '@knitto/ui/spacer';
import CodeIcon from '@knitto/ui/icon/code';
import {useToast} from '@knitto/ui/toast';
import {colors} from '@knitto/styles';
import {styles} from './styles';

const codeSnippets = {
  types: {
    success: `showSuccessToast('Success');`,
    info: `showInfoToast('Info');`,
    warning: `showWarningToast('Warning');`,
    error: `showErrorToast('Error');`,
  },
  rounded: {
    none: `showToast({
  type: 'info',
  message: 'Toast tanpa rounded',
  rounded: 'none',
});`,
    tiny: `showToast({
  type: 'info',
  message: 'Toast rounded tiny',
  rounded: 'tiny',
});`,
    small: `showToast({
  type: 'info',
  message: 'Toast rounded small',
  rounded: 'small',
});`,
    medium: `showToast({
  type: 'info',
  message: 'Toast rounded medium',
  rounded: 'medium',
});`,
    large: `showToast({
  type: 'info',
  message: 'Toast rounded large',
  rounded: 'large',
});`,
    full: `showToast({
  type: 'info',
  message: 'Toast rounded full',
  rounded: 'full',
});`,
  },
  duration: {
    short: `showToast({
  type: 'info',
  message: 'Toast durasi short (2 detik)',
  duration: 'short',
});`,
    long: `showToast({
  type: 'info',
  message: 'Toast durasi long (3.5 detik)',
  duration: 'long',
});`,
  },
  position: {
    bottom: `showToast({
  type: 'info',
  message: 'Toast di posisi bottom',
  position: 'bottom',
});`,
    top: `showToast({
  type: 'info',
  message: 'Toast di posisi top',
  position: 'top',
});`,
  },
  barSpacing: {
    topWithBar: `showToast({
  type: 'info',
  message: 'Toast top dengan top bar spacing',
  position: 'top',
  includeTopBar: true,
});`,
    topWithoutBar: `showToast({
  type: 'info',
  message: 'Toast top tanpa top bar spacing',
  position: 'top',
  includeTopBar: false,
});`,
    bottomWithBar: `showToast({
  type: 'info',
  message: 'Toast bottom dengan bottom bar spacing',
  position: 'bottom',
  includeBottomBar: true,
});`,
    bottomWithoutBar: `showToast({
  type: 'info',
  message: 'Toast bottom tanpa bottom bar spacing',
  position: 'bottom',
  includeBottomBar: false,
});`,
  },
  custom: `showToast({
  type: 'info',
  message: 'Toast dengan konfigurasi kustom',
  backgroundColor: '#FF6B6B',
  borderColor: '#FF5252',
  textColor: '#FFFFFF',
  rounded: 'medium',
  duration: 'long',
  useAction: true,
  onActionClicked: () => console.log('Action clicked'),
  onDismiss: () => console.log('Toast dismissed'),
});`,
};

interface ToastExampleGroupProps {
  title: string;
  children: React.ReactNode;
}

const ToastExampleGroup: React.FC<ToastExampleGroupProps> = ({
  title,
  children,
}) => {
  const [isCodeVisible, setIsCodeVisible] = useState(false);

  const content = (
    <View style={styles.mainContentContainer}>
      <Typography size="reportTitle" style={styles.groupTitle}>
        {title}
      </Typography>
      <View style={styles.buttonsContainer}>{children}</View>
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
        <Text style={styles.codeText}>{getCodeSnippet(title)}</Text>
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

const getCodeSnippet = (title: string): string => {
  switch (title) {
    case 'Toast Types':
      return Object.values(codeSnippets.types).join('\n\n');
    case 'Toast Rounded':
      return Object.values(codeSnippets.rounded).join('\n\n');
    case 'Toast Duration':
      return Object.values(codeSnippets.duration).join('\n\n');
    case 'Toast Position':
      return Object.values(codeSnippets.position).join('\n\n');
    case 'Bar Spacing':
      return Object.values(codeSnippets.barSpacing).join('\n\n');
    case 'Custom Toast':
      return codeSnippets.custom;
    default:
      return '';
  }
};

const ToastExample = () => {
  const {
    showToast,
    showSuccessToast,
    showInfoToast,
    showWarningToast,
    showErrorToast,
  } = useToast();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}>
      <ToastExampleGroup title="Toast Types">
        <Button
          onPress={() => showSuccessToast('Success')}
          styleButton={{width: '100%'}}
          size="medium">
          Success Toast
        </Button>
        <Button
          onPress={() => showInfoToast('Info')}
          styleButton={{width: '100%'}}
          size="medium">
          Info Toast
        </Button>
        <Button
          onPress={() => showWarningToast('Warning')}
          styleButton={{width: '100%'}}
          size="medium">
          Warning Toast
        </Button>
        <Button
          onPress={() => showErrorToast('Error')}
          styleButton={{width: '100%'}}
          size="medium">
          Error Toast
        </Button>
      </ToastExampleGroup>

      <Spacer height={16} />

      <ToastExampleGroup title="Toast Rounded">
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast rounded none',
              rounded: 'none',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          No Rounded
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast rounded tiny',
              rounded: 'tiny',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Tiny Rounded
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast rounded small',
              rounded: 'small',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Small Rounded
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast rounded medium',
              rounded: 'medium',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Medium Rounded
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast rounded large',
              rounded: 'large',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Large Rounded
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast rounded full',
              rounded: 'full',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Full Rounded
        </Button>
      </ToastExampleGroup>

      <Spacer height={16} />

      <ToastExampleGroup title="Toast Duration">
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast 2 seconds',
              duration: 'short',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Short Duration
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast 3.5 seconds',
              duration: 'long',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Long Duration
        </Button>
      </ToastExampleGroup>

      <Spacer height={16} />

      <ToastExampleGroup title="Toast Position">
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast bottom',
              position: 'bottom',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Bottom Position
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast top',
              position: 'top',
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Top Position
        </Button>
      </ToastExampleGroup>

      <Spacer height={16} />

      <ToastExampleGroup title="Bar Spacing">
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast top dengan top bar spacing',
              position: 'top',
              includeTopBar: true,
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Top with Top Bar
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast top tanpa top bar spacing',
              position: 'top',
              includeTopBar: false,
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Top without Top Bar
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast bottom dengan bottom bar spacing',
              position: 'bottom',
              includeBottomBar: true,
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Bottom with Bottom Bar
        </Button>
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Toast bottom tanpa bottom bar spacing',
              position: 'bottom',
              includeBottomBar: false,
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Bottom without Bottom Bar
        </Button>
      </ToastExampleGroup>

      <Spacer height={16} />

      <ToastExampleGroup title="Custom Toast">
        <Button
          onPress={() =>
            showToast({
              type: 'info',
              message: 'Custom',
              backgroundColor: '#FF6B6B',
              borderColor: '#FF5252',
              textColor: '#FFFFFF',
              rounded: 'medium',
              duration: 'long',
              hiddenLabel: true,
              useAction: true,
              onActionClicked: () => console.log('Action clicked'),
              onDismiss: () => console.log('Toast dismissed'),
            })
          }
          styleButton={{width: '100%'}}
          size="medium">
          Show Custom Toast
        </Button>
      </ToastExampleGroup>
    </ScrollView>
  );
};

export default ToastExample;

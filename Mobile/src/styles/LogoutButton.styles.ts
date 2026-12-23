import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',

    backgroundColor: '#28658E',

    borderWidth: 0.5,
    borderColor: '#80B9DE',

    borderRadius: 10,

    paddingHorizontal: 16,
    paddingVertical: 9,

    gap: 7,
  },

  logoutText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});

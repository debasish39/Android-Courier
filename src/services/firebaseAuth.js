
import auth from "@react-native-firebase/auth";

export const firebaseAuth = {
  async sendOTP(phoneNumber: string) {
    const formattedNumber = phoneNumber.startsWith("+")
      ? phoneNumber
      : `+91${phoneNumber}`;

    const confirmation = await auth().signInWithPhoneNumber(
      formattedNumber
    );

    return confirmation;
  },

  async verifyOTP(
    confirmation: Awaited<
      ReturnType<typeof auth.SignInWithPhoneNumber>
    >,
    otp: string
  ) {
    const credential = await confirmation.confirm(otp);

    const firebaseToken = await credential.user.getIdToken();

    return {
      user: credential.user,
      firebaseToken,
    };
  },

  async signOut() {
    await auth().signOut();
  },
};

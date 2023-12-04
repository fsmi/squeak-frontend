export default defineNuxtPlugin(() => {
  return {
    provide: {
      useViewDocument: async (document: string) => {
        console.log(document, `Bearer ${await useApollo().getToken()}`);
        const response = await fetch(document, {
          headers: {
            "Content-Type": "application/pdf",
            Authorization: `Bearer ${await useApollo().getToken()}`,
          },
        });
        console.log("a", response);
        if (!response.ok) {
          return;
        }

        const blob = await response.blob();
        const uri = URL.createObjectURL(blob);
        window.open(uri, "_blank");
      },
    },
  };
});

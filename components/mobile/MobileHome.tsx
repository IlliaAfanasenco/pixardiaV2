import MobileHeader from "./MobileHeader";
import MobilePreviewNavigation from "./MobilePreviewNavigation";

import MobileHeroSection from "./sections/MobileHeroSection";
import MobileCraftingSection from "./sections/MobileCraftingSection";
import MobileNeuralSection from "./sections/MobileNeuralSection";
import MobileProductSection from "./sections/MobileProductSection";
import MobileArchiveSection from "./sections/MobileArchiveSection";
import MobileContactSection from "./sections/MobileContactSection";
import { contactPrefillCatalog } from "@/features/contact/contactPrefillCatalog.server";


export default function MobileHome() {
    return (
        <div
            data-mobile-home
            className="mx-auto w-full max-w-[430px] overflow-x-clip"
        >
            <MobilePreviewNavigation />
            <div
            >
                <MobileHeader />
                <MobileHeroSection />
            </div>

            <MobileCraftingSection />
            <MobileNeuralSection />
            <MobileProductSection />
            <MobileArchiveSection />
            <MobileContactSection catalog={contactPrefillCatalog} />

        </div>
    );
}

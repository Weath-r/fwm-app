import FthiotidaSectionView from "./FthiotidaSectionView";
import { loadFthiotidaDays } from "./loadFthiotidaDays";

type FthiotidaSectionProps = {
    lng: string;
};

export default async function FthiotidaSection({ lng }: FthiotidaSectionProps) {
    const { today, tomorrow } = await loadFthiotidaDays(lng);
    return <FthiotidaSectionView lng={lng} today={today} tomorrow={tomorrow} />;
}

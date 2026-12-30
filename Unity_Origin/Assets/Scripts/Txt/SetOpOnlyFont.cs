using UnityEngine;
using UnityEngine.UI;

public class SetOpOnlyFont : MonoBehaviour
{
    private Text txt;

    private void Start()
    {
        txt = GetComponent<Text>();

        CngTxt();

        Setting.set.CngTxt += CngTxt;
    }

    private void CngTxt()
    {
        txt.font = Resources.Load<Font>("Fonts/" + Setting.set.lang[Setting.set.GetLangIndexName()].font);
    }
}

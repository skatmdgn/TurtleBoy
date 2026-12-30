using UnityEngine;
using UnityEngine.UI;

public class OpMainTxtCon : MonoBehaviour
{
    private Text txt;

    [HideInInspector]
    public byte match = 0;

    private string defaultTxt;

    private void Start()
    {
        txt = GetComponent<Text>();
        defaultTxt = Setting.set.FindTxt("op");
        txt.text = defaultTxt;

        CngFont();

        Setting.set.CngTxt += () =>
        {
            defaultTxt = Setting.set.FindTxt("op");
            CngFont();
        };
    }

    private void CngFont()
    {
        txt.font = Resources.Load<Font>("Fonts/" + Setting.set.lang[Setting.set.GetLangIndexName()].font);
        CngTxt();
    }

    public void CngTxt()
    {
        if (match == 1 && txt.text != defaultTxt) txt.text = defaultTxt;
        else if (match == 2) txt.text = Setting.set.FindTxt("play");
        else if (match == 3) txt.text = Setting.set.FindTxt("aud");
        else if (match == 4) txt.text = Setting.set.FindTxt("con");
    }
}
